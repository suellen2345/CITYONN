const PERIOD = 30_000;
const TEMPORAL_FIELDS = new Set(['starts_at', 'ends_at', 'valid_until', 'promotion_ends_at']);

function delayFor(times: readonly string[], serverTime: number, receivedAt: number, now: number) {
  if (!Number.isFinite(serverTime)) return PERIOD;
  const next = Math.min(...times.map(Date.parse).filter((time) => time > serverTime));
  return Math.max(500, Math.min(PERIOD, next - serverTime - (now - receivedAt)));
}

export function catalogRefreshInterval(data: unknown, receivedAt: number, now = Date.now()) {
  if (
    !data ||
    typeof data !== 'object' ||
    !('meta' in data) ||
    !data.meta ||
    typeof data.meta !== 'object' ||
    !('server_time' in data.meta) ||
    typeof data.meta.server_time !== 'string'
  )
    return PERIOD;

  const times: string[] = [];
  function collect(value: unknown) {
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      if (TEMPORAL_FIELDS.has(key) && typeof child === 'string') times.push(child);
      else if (child && typeof child === 'object') collect(child);
    }
  }
  collect(data);
  return delayFor(times, Date.parse(data.meta.server_time), receivedAt, now);
}
