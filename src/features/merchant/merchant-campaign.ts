import { choice, commercialRpc, id, nullableText, requiredText, rows } from './merchant-commercial';
import { type ContentKind } from './merchant-content';

export type CampaignKind = Extract<ContentKind, 'promotion' | 'coupon' | 'event'>;
export const campaignSections = {
  promotion: 'promocao',
  coupon: 'cupom',
  event: 'evento',
} as const;
export const benefitTypes = ['percentage', 'fixed', 'descriptive'] as const;
export const admissionTypes = ['free', 'paid', 'unknown'] as const;

function cents(value: unknown) {
  if (value === null) return null;
  if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) return value;
  throw Error('Resposta comercial inválida.');
}

function classifications(value: unknown) {
  return rows(value, (row) => ({
    category: id(row.category_id),
    subcategory: row.subcategory_id === null ? null : id(row.subcategory_id),
  }));
}

export async function loadCampaign(advertiser: string, kind: CampaignKind, content: string) {
  const [item] = rows(
    await commercialRpc('advertiser_content_v1', {
      advertiser_id: advertiser,
      kind,
      content_id: content,
    }),
    (row) => ({
      id: id(row.id),
      title: requiredText(row.title),
      city: id(row.city_id),
      updatedAt: requiredText(row.updated_at),
      media: row.image_media_id === null ? null : id(row.image_media_id),
      status: choice(row.publication_status, ['draft', 'published', 'paused', 'archived'] as const),
      moderation: choice(row.moderation_status, ['clear', 'blocked', 'in_review'] as const),
      starts: requiredText(row.starts_at),
      ends: requiredText(row.ends_at),
      ended: nullableText(row.ended_at),
      classifications: classifications(row.classifications),
      conditions: nullableText(kind === 'event' ? row.admission_conditions : row.conditions) ?? '',
      promotion:
        kind === 'promotion'
          ? {
              target: id(row.product_listing_id ?? row.service_listing_id),
              kind: row.product_listing_id
                ? ('product_listing' as const)
                : ('service_listing' as const),
              price: cents(row.promotional_price_cents),
            }
          : null,
      coupon:
        kind === 'coupon'
          ? {
              type: choice(row.benefit_type, benefitTypes),
              value: cents(row.benefit_value),
              description: requiredText(row.benefit_description),
              code: nullableText(row.code),
            }
          : null,
      event:
        kind === 'event'
          ? {
              type: choice(row.admission_type, admissionTypes),
              price: cents(row.admission_price_cents),
              description: requiredText(row.description),
              venue: nullableText(row.venue_name),
              address: nullableText(row.venue_address),
              location: row.location_id === null ? null : id(row.location_id),
            }
          : null,
    }),
  );
  if (!item || item.id !== content) throw Error('Resposta comercial inválida.');
  return item;
}

export type Campaign = Awaited<ReturnType<typeof loadCampaign>>;

export async function loadPromotionTargets(advertiser: string, city: string, after?: string) {
  return rows(
    await commercialRpc('advertiser_promotion_targets_v1', {
      advertiser_id: advertiser,
      city_id: city,
      after_id: after,
      page_size: 15,
    }),
    (row) => ({
      id: id(row.id),
      title: requiredText(row.title),
      price: cents(row.price_cents),
      kind: choice(row.kind, ['product_listing', 'service_listing'] as const),
    }),
  );
}

export function formatCampaignTime(instant: string, timezone: string) {
  const value = new Intl.DateTimeFormat('fr-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(instant));
  const parts = Object.fromEntries(value.map(({ type, value }) => [type, value]));
  return [parts.day, parts.month, parts.year].join('/') + ' ' + parts.hour + ':' + parts.minute;
}

export function parseCampaignTime(input: string, timezone: string, previous?: string) {
  const local = input.trim();
  if (previous && formatCampaignTime(previous, timezone) === local)
    return new Date(previous).toISOString();
  const match = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(local);
  const [day, month, year, hour, minute] = match?.slice(1) ?? [];
  const wall = Date.parse([year, month, day].join('-') + 'T' + hour + ':' + minute + ':00Z');
  if (!Number.isFinite(wall)) throw Error('Informe data e hora no formato DD/MM/AAAA HH:MM.');
  const offsets = new Set(
    [-1, 0, 1].map((dayOffset) => {
      const sample = wall + dayOffset * 86400000;
      const parts = new Intl.DateTimeFormat('en', {
        timeZone: timezone,
        timeZoneName: 'longOffset',
      }).formatToParts(new Date(sample));
      const offset = parts.find(({ type }) => type === 'timeZoneName')?.value;
      const match = /^GMT([+-])(\d{2}):(\d{2})$/.exec(offset ?? '');
      return match ? (match[1] === '-' ? -1 : 1) * (+match[2] * 60 + +match[3]) : 0;
    }),
  );
  const candidates = [...offsets]
    .map((offset) => new Date(wall - offset * 60000).toISOString())
    .filter((candidate) => formatCampaignTime(candidate, timezone) === local);
  if (candidates.length !== 1)
    throw Error('Escolha uma data e hora válida e sem ambiguidade no fuso da cidade.');
  return candidates[0];
}
