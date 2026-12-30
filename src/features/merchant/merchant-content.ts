import {
  choice,
  commercialRpc,
  flag,
  id,
  nullableText,
  object,
  requiredText,
  rows,
} from './merchant-commercial';

export const kindLabels = {
  product_listing: 'Produto',
  service_listing: 'Serviço',
  promotion: 'Promoção',
  coupon: 'Cupom',
  event: 'Evento',
} as const;

export const situationLabels = {
  draft: 'Rascunho',
  published: 'Publicado',
  paused: 'Pausado',
  archived: 'Arquivado',
  moderated: 'Retirado por moderação',
  scheduled: 'Agendado',
  expired: 'Expirado',
  ended: 'Encerrado',
  attention: 'Precisa de atenção',
} as const;

export type ContentKind = keyof typeof kindLabels;
export type ListingKind = Extract<ContentKind, 'product_listing' | 'service_listing'>;
export type Situation = keyof typeof situationLabels;
export type ContentAction = 'publish' | 'pause' | 'reactivate' | 'archive' | 'end' | 'confirm';

const kinds: ContentKind[] = ['product_listing', 'service_listing', 'promotion', 'coupon', 'event'];
const situations: Situation[] = [
  'draft',
  'published',
  'paused',
  'archived',
  'moderated',
  'scheduled',
  'expired',
  'ended',
];
export const pricingTypes = ['fixed', 'from', 'quote'] as const;
const moderationStates = ['clear', 'blocked', 'in_review'] as const;
const publicationStates = ['draft', 'published', 'paused', 'archived'] as const;
const catalogStates = ['unlinked', 'pending', 'confirmed', 'rejected'] as const;

function integer(value: unknown) {
  if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) return value;
  throw Error('Resposta comercial inválida.');
}

export const contentSections = {
  product_listing: 'produto',
  service_listing: 'servico',
  promotion: 'promocao',
  coupon: 'cupom',
  event: 'evento',
} as const;

export function isSituation(value: unknown): value is Situation {
  return typeof value === 'string' && Object.hasOwn(situationLabels, value);
}

export function isContentKind(value: unknown): value is ContentKind {
  return typeof value === 'string' && Object.hasOwn(kindLabels, value);
}

export function parseContentPage(value: unknown) {
  if (!object(value)) throw Error('Resposta comercial inválida.');
  return {
    hasMore: flag(value.has_more),
    items: rows(value.items, (row) => {
      if (!Array.isArray(row.attention)) throw Error('Resposta comercial inválida.');
      return {
        id: id(row.id),
        kind: choice(row.kind, kinds),
        title: requiredText(row.title),
        status: choice(row.publication_status, publicationStates),
        moderation: choice(row.moderation_status, moderationStates),
        situation: choice(row.situation, situations),
        updatedAt: requiredText(row.updated_at),
        endsAt: nullableText(row.ends_at),
        attention: row.attention.map((item: unknown) =>
          choice(item, ['moderation', 'price', 'catalog', 'expiring'] as const),
        ),
      };
    }),
  };
}

export type ContentRow = ReturnType<typeof parseContentPage>['items'][number];

export async function loadContentPage(
  advertiser: string,
  filters: { kind?: ContentKind; situation?: Situation; query?: string },
  cursor?: Pick<ContentRow, 'id' | 'kind'>,
) {
  return parseContentPage(
    await commercialRpc('advertiser_content_center_v1', {
      advertiser_id: advertiser,
      ...filters,
      after_id: cursor?.id,
      after_kind: cursor?.kind,
      page_size: 15,
    }),
  );
}

export async function changeContentState(
  advertiser: string,
  kind: ContentKind,
  content: string,
  action: ContentAction,
) {
  const scope = { advertiser_id: advertiser, content_id: content };
  if (action === 'confirm') return commercialRpc('advertiser_confirm_price_v1', scope);
  return commercialRpc('advertiser_publication_state_v1', { ...scope, kind, action });
}

export async function loadListing(advertiser: string, kind: ListingKind, content: string) {
  const items = rows(
    await commercialRpc('advertiser_content_v1', {
      advertiser_id: advertiser,
      kind,
      content_id: content,
    }),
    (row) => ({
      id: id(row.id),
      city: id(row.city_id),
      title: requiredText(row.title),
      description: requiredText(row.description),
      status: choice(row.publication_status, publicationStates),
      moderation: choice(row.moderation_status, moderationStates),
      updatedAt: requiredText(row.updated_at),
      location: row.location_id === null ? null : id(row.location_id),
      media: row.image_media_id === null ? null : id(row.image_media_id),
      price: row.price_cents === null ? null : integer(row.price_cents),
      pricing:
        kind === 'service_listing' ? choice(row.pricing_type, pricingTypes) : ('fixed' as const),
      confirmedAt: kind === 'product_listing' ? nullableText(row.price_confirmed_at) : null,
      catalogStatus:
        kind === 'product_listing' ? choice(row.catalog_link_status, catalogStates) : null,
      classifications: rows(row.classifications, (c) => ({
        category: id(c.category_id),
        subcategory: c.subcategory_id === null ? null : id(c.subcategory_id),
      })),
    }),
  );
  if (items.length !== 1 || items[0].id !== content) throw Error('Resposta comercial inválida.');
  return items[0];
}

export type Listing = Awaited<ReturnType<typeof loadListing>>;

export async function searchCommercialCatalog(advertiser: string, query: string, cursor?: string) {
  return rows(
    await commercialRpc('advertiser_catalog_v1', {
      advertiser_id: advertiser,
      query,
      after_id: cursor,
      page_size: 15,
    }),
    (row) => ({
      id: id(row.id),
      name: requiredText(row.name),
      brand: nullableText(row.brand),
      model: nullableText(row.model),
      variant: nullableText(row.variant),
      unit: nullableText(row.unit),
      quantity:
        row.quantity === null
          ? null
          : typeof row.quantity === 'number' && Number.isFinite(row.quantity)
            ? row.quantity
            : (() => {
                throw Error('Resposta comercial inválida.');
              })(),
    }),
  );
}

export function parsePrice(input: string) {
  const entered = input.trim();
  const value = /^\d{1,3}(?:\.\d{3})+,\d{1,2}$/.test(entered)
    ? entered.replaceAll('.', '')
    : entered;
  if (!/^\d+(?:[,.]\d{1,2})?$/.test(value)) throw Error('Informe um preço válido em reais.');
  const [whole, decimal = ''] = value.split(/[,.]/);
  const cents = Number(whole) * 100 + Number(decimal.padEnd(2, '0'));
  if (!Number.isSafeInteger(cents) || cents <= 0) throw Error('Informe um preço válido em reais.');
  return cents;
}

export function formatEditablePrice(cents: number | null | undefined) {
  if (cents == null) return '';
  return Math.floor(cents / 100) + ',' + String(cents % 100).padStart(2, '0');
}
