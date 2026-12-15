import type { CategoryPage, CityCatalog } from '@/services/catalog/catalog-source';

export function categoryOffers(catalog: CityCatalog, page: CategoryPage) {
  if (page.variant !== 'companies' || !page.offerIds) return [];
  const offerIds = new Set(page.offerIds);
  return [
    ...catalog.dailyOffers,
    ...catalog.promotionalOffers,
    ...catalog.priceHighlights,
    ...catalog.trendingOffers,
  ].filter(({ id }) => offerIds.has(id));
}
