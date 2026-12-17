import type { CityCatalog } from '@/services/catalog/catalog-source';

export function resolveCategoryContent(catalog: CityCatalog, slug: string) {
  const category = catalog.categories.find((entry) => entry.slug === slug);
  if (!category) return;
  const belongs = (entry: { categoryId: string }) => entry.categoryId === category.id;
  const classified = new Set(
    catalog.classifications.filter(belongs).map(({ businessId }) => businessId),
  );

  return {
    category,
    projectedAt: catalog.projectedAt,
    classifications: catalog.classifications.filter(belongs),
    subcategories: catalog.subcategories.filter(belongs),
    profiles: catalog.establishments.filter(({ id }) => classified.has(id)),
    products: catalog.listings.filter(belongs),
    services: catalog.services.filter(belongs),
    offers: catalog.promotionalOffers.filter(belongs),
    events: catalog.upcomingEvents.filter(belongs),
  };
}

export type CategoryContent = NonNullable<ReturnType<typeof resolveCategoryContent>>;
