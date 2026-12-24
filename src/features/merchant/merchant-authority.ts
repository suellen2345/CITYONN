import { merchantClient, validName } from './merchant-auth';

const states = ['draft', 'in_review', 'approved', 'rejected', 'suspended'] as const;
type ApprovalState = (typeof states)[number];

export type Merchant = { id: string; status: ApprovalState };
export type Authority = { hasProfile: boolean; administrative: boolean; merchants: Merchant[] };

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function parseAuthority(value: unknown, userId: string): Authority {
  const row: unknown = Array.isArray(value) && value.length === 1 ? value[0] : null;
  if (
    !record(row) ||
    row.user_id !== userId ||
    typeof row.has_profile !== 'boolean' ||
    (row.admin_role !== null && typeof row.admin_role !== 'string') ||
    !Array.isArray(row.advertisers)
  ) {
    throw new Error('Resposta de autorização inválida.');
  }
  const merchants = row.advertisers.map((item: unknown) => {
    if (
      !record(item) ||
      item.role !== 'owner' ||
      typeof item.advertiser_id !== 'string' ||
      !/^[0-9a-f-]{36}$/i.test(item.advertiser_id)
    ) {
      throw new Error('Vínculo inválido.');
    }
    const status = states.find((state) => state === item.approval_status);
    if (!status) throw new Error('Estado comercial inválido.');
    return { id: item.advertiser_id, status };
  });
  return { hasProfile: row.has_profile, administrative: row.admin_role !== null, merchants };
}

export async function loadAuthority(userId: string, name?: string) {
  if (!merchantClient) throw new Error('Serviço indisponível.');
  const api = merchantClient.schema('api');
  if (name !== undefined) {
    const { error } = await api.rpc('initialize_personal_profile', { name });
    if (error) throw error;
  }
  const { data, error } = await api.rpc('current_authority');
  if (error) throw error;
  const authority = parseAuthority(data, userId);
  if (!authority.hasProfile && !authority.administrative && name === undefined) {
    const { data, error } = await merchantClient.auth.getUser();
    if (error) throw error;
    if (data.user.id !== userId) throw new Error('A conta mudou.');
    const signupName: unknown = data.user.user_metadata.full_name;
    if (typeof signupName === 'string' && validName(signupName.trim())) {
      return loadAuthority(userId, signupName.trim());
    }
  }
  return authority;
}

export async function loadMerchantName(id: string) {
  if (!merchantClient) throw new Error('Serviço indisponível.');
  const { data, error } = await merchantClient
    .schema('api')
    .rpc('advertiser_dashboard_v1', { advertiser_id: id });
  if (error) throw error;
  const result: unknown = data;
  if (
    !record(result) ||
    !record(result.profile) ||
    result.profile.id !== id ||
    typeof result.profile.display_name !== 'string'
  ) {
    throw new Error('Perfil comercial inválido.');
  }
  return result.profile.display_name;
}

export async function loadMerchantReason(merchant: Merchant) {
  if (merchant.status !== 'rejected' && merchant.status !== 'suspended') return undefined;
  if (!merchantClient) throw new Error('Serviço indisponível.');
  const suspended = merchant.status === 'suspended';
  const api = merchantClient.schema('api');
  let cursor: string | undefined;
  let latest: { date: string; reason: string } | undefined;
  do {
    const { data, error } = await api.rpc('advertiser_history_v1', {
      advertiser_id: merchant.id,
      history_kind: suspended ? 'suspension' : 'registration',
      after_id: cursor,
      page_size: 100,
    });
    if (error) throw error;
    const page: unknown = data;
    if (!Array.isArray(page)) throw new Error('Histórico inválido.');
    let lastId: string | undefined;
    for (const item of page as unknown[]) {
      if (!record(item) || typeof item.id !== 'string') throw new Error('Histórico inválido.');
      lastId = item.id;
      const date = suspended ? item.created_at : item.decided_at;
      if (
        item.decision === merchant.status &&
        typeof date === 'string' &&
        typeof item.reason === 'string' &&
        (!latest || date >= latest.date)
      ) {
        latest = { date, reason: item.reason };
      }
    }
    if (lastId && cursor && lastId <= cursor) throw new Error('Cursor inválido.');
    cursor = page.length === 100 ? lastId : undefined;
  } while (cursor);
  return latest?.reason;
}
