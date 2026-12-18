import { matchesSearch, normalizeSearch } from '@/utils/search-match';

import type { CityCatalog } from './catalog-source';

export const SEARCH_TYPES = [
  'products',
  'businesses',
  'services',
  'offers',
  'coupons',
  'events',
] as const;
export type SearchType = (typeof SEARCH_TYPES)[number];

type EntityByType = {
  products: CityCatalog['listings'][number];
  businesses: CityCatalog['establishments'][number];
  services: CityCatalog['services'][number];
  offers: CityCatalog['promotionalOffers'][number];
  coupons: CityCatalog['coupons'][number];
  events: CityCatalog['events'][number];
};
type Classification = { categoryId: string; subcategoryId?: string };
type Hit<Type extends SearchType> = {
  type: Type;
  id: string;
  cityId: string;
  title: string;
  classifications: readonly Classification[];
  advertiserId?: string;
  advertiserName?: string;
  entity: EntityByType[Type];
};
export type SearchHit = { [Type in SearchType]: Hit<Type> }[SearchType];
type SearchDocument = {
  hit: SearchHit;
  identifiers: readonly (string | undefined)[];
  description: readonly (string | undefined)[];
};

export function projectSearchDocuments(catalog: CityCatalog): readonly SearchDocument[] {
  const names = new Map(catalog.establishments.map(({ id, name }) => [id, name]));
  const categories = new Map(catalog.categories.map(({ id, name }) => [id, name]));
  const subs = new Map(catalog.subcategories.map(({ id, name }) => [id, name]));
  function document<Type extends SearchType>(
    type: Type,
    entity: EntityByType[Type],
    title: string,
    classifications: readonly Classification[],
    advertiserId?: string,
    identifiers: readonly (string | undefined)[] = [],
    description: readonly (string | undefined)[] = [],
  ) {
    const advertiserName = advertiserId ? names.get(advertiserId) : undefined;
    return {
      hit: {
        type,
        entity,
        id: entity.id,
        cityId: catalog.city.id,
        title,
        classifications,
        advertiserId,
        advertiserName,
      },
      identifiers: [
        ...identifiers,
        advertiserName,
        ...classifications.flatMap(({ categoryId, subcategoryId }) => [
          categories.get(categoryId),
          subcategoryId ? subs.get(subcategoryId) : undefined,
        ]),
      ],
      description,
    };
  }
  return [
    ...catalog.listings.map((item) =>
      document('products', item, item.name, [item], item.establishmentId, [
        item.identity.brand,
        item.identity.model,
        item.identity.variant,
        String(item.identity.quantity),
        item.identity.unit,
      ]),
    ),
    ...catalog.establishments.map((item) =>
      document(
        'businesses',
        item,
        item.name,
        catalog.classifications.filter(({ businessId }) => item.id === businessId),
        item.id,
      ),
    ),
    ...catalog.services.map((item) =>
      document('services', item, item.name, [item], item.establishmentId, [], [item.description]),
    ),
    ...catalog.promotionalOffers.map((item) =>
      document('offers', item, item.title, [item], item.advertiserId),
    ),
    ...catalog.coupons.map((item) =>
      document(
        'coupons',
        item,
        item.benefit,
        [item],
        item.establishmentId,
        [item.name],
        [item.conditions],
      ),
    ),
    ...catalog.events.map((item) =>
      document(
        'events',
        item,
        item.name,
        [item],
        item.establishmentId,
        [item.venue],
        [item.description],
      ),
    ),
  ];
}

export function searchCatalog(documents: readonly SearchDocument[], term: string): SearchHit[] {
  const query = normalizeSearch(term);
  if (!query) return [];
  const seen = new Set<string>();
  return documents
    .flatMap(({ hit, identifiers, description }) => {
      const title = normalizeSearch(hit.title);
      if (!matchesSearch(query, [title, ...identifiers, ...description])) return [];
      const key = hit.type + ':' + hit.id;
      if (seen.has(key)) return [];
      seen.add(key);
      const rank =
        title === query
          ? 0
          : title.startsWith(query)
            ? 1
            : matchesSearch(query, [title])
              ? 2
              : matchesSearch(query, [title, ...identifiers])
                ? 3
                : 4;
      return [{ hit, rank, title }];
    })
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        a.title.localeCompare(b.title, 'pt-BR') ||
        a.hit.type.localeCompare(b.hit.type) ||
        a.hit.id.localeCompare(b.hit.id),
    )
    .map(({ hit }) => hit);
}

export type SearchFilters = {
  type?: SearchType;
  categoryId?: string;
  subcategoryId?: string;
  order?: 'validity' | 'date';
};

export function filterSearch(hits: readonly SearchHit[], filters: SearchFilters) {
  const results = hits.filter(
    (hit) =>
      (!filters.type || filters.type === hit.type) &&
      ((!filters.categoryId && !filters.subcategoryId) ||
        hit.classifications.some(
          (item) =>
            (!filters.categoryId || filters.categoryId === item.categoryId) &&
            (!filters.subcategoryId || filters.subcategoryId === item.subcategoryId),
        )),
  );
  const date = (hit: SearchHit) => {
    if (hit.type === 'events') return Date.parse(hit.entity.startsAt);
    if (hit.type === 'offers') return Date.parse(hit.entity.validUntil);
    if (hit.type === 'coupons') return Date.parse(hit.entity.endsAt);
    return Infinity;
  };
  if (filters.order)
    results.sort((a, b) => {
      const first = date(a);
      const second = date(b);
      return first === second ? 0 : first - second;
    });
  return results;
}
