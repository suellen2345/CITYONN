import type { CityCatalog } from './catalog-source';

export function resolveBusiness(catalog: CityCatalog, id: string) {
  const profile = catalog.establishments.find((item) => item.id === id);
  if (!profile) return;
  const classifications = catalog.classifications.filter(({ businessId }) => businessId === id);
  const categories = catalog.categories.filter(({ id }) =>
    classifications.some(({ categoryId }) => categoryId === id),
  );
  const subcategories = catalog.subcategories.filter(({ id, categoryId }) =>
    classifications.some((link) => link.categoryId === categoryId && link.subcategoryId === id),
  );
  const owns = ({ establishmentId }: { establishmentId: string }) => establishmentId === id;
  return {
    profile,
    categories,
    subcategories,
    address: catalog.mapLocations.find(
      ({ businessId, public: visible, confirmed }) => businessId === id && visible && confirmed,
    )?.address,
    contacts: catalog.contacts.filter(
      ({ businessId, public: visible }) => businessId === id && visible,
    ),
    products: catalog.listings.filter(owns),
    services: catalog.services.filter(owns),
    offers: catalog.promotionalOffers.filter(({ advertiserId }) => advertiserId === id),
    coupons: catalog.coupons.filter(owns),
    events: catalog.events.filter(owns),
  };
}

export function resolveService(catalog: CityCatalog, id: string) {
  const service = catalog.services.find((item) => item.id === id);
  if (!service) return;
  const business = resolveBusiness(catalog, service.establishmentId);
  if (!business) return;
  return {
    service,
    business,
    category: business.categories.find(({ id }) => id === service.categoryId),
    subcategory: catalog.subcategories.find(
      ({ id, categoryId }) => id === service.subcategoryId && categoryId === service.categoryId,
    ),
    promotion: catalog.promotionalOffers.find(
      ({ target }) => target?.kind === 'service' && target.id === service.id,
    ),
  };
}
