import type { CategoryPage, CityCatalog } from '@/services/catalog/catalog-source';

export function categoryOffers(catalog: CityCatalog, page: CategoryPage) {
  return catalog.promotionalOffers.filter((offer) => offer.categoryId === page.category.id);
}
