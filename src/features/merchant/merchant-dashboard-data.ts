import { publicRpc } from '@/services/catalog/public-api';
import type { PublicAdvertiserContentSegmentV1 } from '@/services/catalog/transport/public-v1';

import { loadContentPage, type ContentRow } from './merchant-content';

export async function loadMerchantSummary(advertiser: string) {
  const records: ContentRow[] = [];
  const seen = new Set<string>();
  let cursor: Pick<ContentRow, 'id' | 'kind'> | undefined;
  do {
    const page = await loadContentPage(advertiser, {}, cursor);
    for (const row of page.items) {
      const key = row.kind + row.id;
      if (seen.has(key)) throw Error('A lista mudou durante a atualização.');
      seen.add(key);
      records.push(row);
    }
    const last = page.items.at(-1);
    if (page.hasMore && !last) throw Error('Não foi possível completar a lista.');
    cursor = page.hasMore ? last : undefined;
  } while (cursor);

  return summarizeMerchantContent(records);
}

export function summarizeMerchantContent(records: ContentRow[]) {
  const active = records.filter(
    (item) =>
      item.situation === 'published' && item.status === 'published' && item.moderation === 'clear',
  );
  return {
    drafts: records.filter((item) => item.situation === 'draft').length,
    corrections: records.filter(
      (item) => item.status !== 'archived' && item.moderation === 'blocked',
    ).length,
    stalePrices: records.filter((item) => item.attention.includes('price')).length,
    expiring: active.filter((item) => item.attention.includes('expiring')).length,
  };
}

const publicSegments = ['products', 'services', 'offers', 'coupons', 'events'] as const;

export async function loadPublicMerchantSummary(
  merchant: string,
  cities: string[],
  signal: AbortSignal,
) {
  const ids = new Map(publicSegments.map((segment) => [segment, new Set<string>()]));
  for (const city of cities) {
    await Promise.all(
      publicSegments.map(async (segment) => {
        const visible = await loadVisibleIds(merchant, city, segment, signal);
        for (const id of visible) ids.get(segment)?.add(id);
      }),
    );
  }

  return {
    active: Array.from(ids.values()).reduce((sum, items) => sum + items.size, 0),
    products: ids.get('products')?.size ?? 0,
    offers: ids.get('offers')?.size ?? 0,
  };
}

async function loadVisibleIds(
  merchant: string,
  city: string,
  segment: PublicAdvertiserContentSegmentV1,
  signal: AbortSignal,
) {
  const ids = new Set<string>();
  const seenCursors = new Set<string>();
  let cursor: string | undefined;
  do {
    const page = await publicRpc(
      'get_advertiser_content_v1',
      {
        p_city_id: city,
        p_advertiser_id: merchant,
        p_segment: segment,
        p_cursor: cursor,
      },
      signal,
    );
    if (!page) return ids;
    if (page.advertiser_id !== merchant || page.segment !== segment)
      throw Error('Resposta pública de outro negócio ou tipo de publicação.');
    for (const item of page.items) ids.add(item.id);
    cursor = page.page_info.has_more ? (page.page_info.next_cursor ?? undefined) : undefined;
    if (page.page_info.has_more && (!cursor || seenCursors.has(cursor)))
      throw Error('Não foi possível completar a consulta pública.');
    if (cursor) seenCursors.add(cursor);
  } while (cursor);
  return ids;
}
