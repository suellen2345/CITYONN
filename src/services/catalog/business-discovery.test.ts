import { resolveBusiness, resolveService } from './business-discovery';
import { createDemoRecords, PASSOS } from './catalog-fixtures';
import { projectCity } from './catalog-queries';
import { resolveProduct } from './product-discovery';

const now = Date.parse('2026-01-10T12:00:00Z');
const records = createDemoRecords(now);
const catalog = projectCity(records, PASSOS.id, now)!;

it('resolve classificações e publicações do anunciante separadamente', () => {
  const restaurant = resolveBusiness(catalog, 'restaurant-panelinha')!;
  expect(restaurant.categories.map(({ id }) => id)).toEqual(['restaurants', 'events']);
  expect(restaurant.products.map(({ id }) => id)).toEqual(['pizza', 'hamburger']);
  expect(restaurant.coupons.map(({ id }) => id)).toEqual(['coupon-demo']);
  expect(restaurant.events).toEqual([]);
  expect(resolveBusiness(catalog, 'store-vitrine')).toMatchObject({
    products: [],
    services: [],
    offers: [],
    events: [],
  });
  expect(resolveProduct(catalog, { kind: 'anuncio', id: 'rice-atacadao' })).toMatchObject({
    kind: 'anuncio',
    listing: { effectivePriceInCents: 2290 },
    advertiserName: 'Mercado Santa Clara',
  });
});

it('protege endereços e visibilidade de perfis e serviços entre cidades', () => {
  const privateLocation = { ...records.locations[0]!, businessId: 'service-rapido', public: false };
  const foreign = { ...PASSOS, id: 'outra' };
  const data = {
    ...records,
    cities: [...records.cities, foreign],
    locations: [...records.locations, privateLocation],
  };
  expect(resolveBusiness(projectCity(data, PASSOS.id, now)!, 'service-rapido')).toMatchObject({
    profile: { kind: 'professional' },
    address: undefined,
    services: [{ id: 'repair-demo' }],
  });
  expect(resolveBusiness(catalog, 'suspended-demo')).toBeUndefined();
  expect(resolveService(projectCity(data, foreign.id, now)!, 'repair-demo')).toBeUndefined();
  const hidden = {
    ...data,
    services: data.services.map((service) => ({ ...service, moderated: true })),
  };
  expect(resolveService(projectCity(hidden, PASSOS.id, now)!, 'repair-demo')).toBeUndefined();
});

it('reaproveita promoção efetiva de serviço e modalidades existentes', () => {
  const repair = resolveService(catalog, 'repair-demo')!;
  expect(repair.service).toMatchObject({ priceMode: 'from', effectivePriceInCents: 6500 });
  const template = records.promotions[0]!;
  const promoted = {
    ...records,
    promotions: [
      ...records.promotions,
      {
        ...template,
        id: 'promo-servico',
        categoryId: 'services',
        establishmentId: 'service-rapido',
        target: { kind: 'service' as const, id: 'repair-demo' },
        priceInCents: 5500,
      },
    ],
  };
  expect(resolveService(projectCity(promoted, PASSOS.id, now)!, 'repair-demo')).toMatchObject({
    service: { effectivePriceInCents: 5500 },
    promotion: { priceInCents: 5500, previousPriceInCents: 6500 },
  });
});
