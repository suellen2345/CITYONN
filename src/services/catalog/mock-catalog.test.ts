import { createDemoRecords, PASSOS } from './catalog-fixtures';
import { projectCity } from './catalog-queries';
import { mockCatalog } from './mock-catalog';

const now = Date.parse('2026-01-10T12:00:00Z');
const records = createDemoRecords(now);

it('mantém IDs únicos e referências válidas para classificação e publicações', () => {
  for (const collection of [
    records.categories,
    records.subcategories,
    records.profiles,
    records.products,
    records.listings,
    records.services,
    records.promotions,
    records.coupons,
    records.events,
    records.features,
  ]) {
    expect(new Set(collection.map(({ id }) => id)).size).toBe(collection.length);
  }
  expect(records.categories).toHaveLength(12);
  expect(new Set(records.categories.map(({ model }) => model))).toEqual(
    new Set(['commerce', 'services', 'events', 'food']),
  );
  for (const sub of records.subcategories)
    expect(records.categories.some((cat) => cat.id === sub.categoryId)).toBe(true);
  for (const link of records.classifications) {
    expect(records.profiles.some((profile) => profile.id === link.businessId)).toBe(true);
    expect(records.categories.some((category) => category.id === link.categoryId)).toBe(true);
  }
  for (const item of [
    ...records.listings,
    ...records.services,
    ...records.events,
    ...records.coupons,
    ...records.promotions,
  ]) {
    expect(records.classifications).toContainEqual({
      businessId: item.establishmentId,
      categoryId: item.categoryId,
    });
  }
  for (const promo of records.promotions) {
    const targets = promo.target.kind === 'product' ? records.listings : records.services;
    expect(targets.find((target) => target.id === promo.target.id)?.establishmentId).toBe(
      promo.establishmentId,
    );
  }
});

it('restringe as projeções e o acesso por ID à cidade e ao estado público', async () => {
  expect(await mockCatalog.listCities()).toEqual([PASSOS]);
  expect(await mockCatalog.getCityCatalog('unknown')).toBeNull();
  const other = { ...PASSOS, id: 'teste' };
  const foreign = { ...records.profiles[0]!, id: 'foreign', cityId: other.id };
  const data = {
    ...records,
    cities: [PASSOS, other],
    profiles: [...records.profiles, foreign],
    classifications: [
      ...records.classifications,
      { businessId: foreign.id, categoryId: 'supermarkets' },
    ],
  };
  const catalog = projectCity(data, PASSOS.id, now)!;
  expect(projectCity(data, other.id, now)?.establishments.map(({ id }) => id)).toEqual(['foreign']);
  expect(
    projectCity({ ...data, cities: [{ ...other, enabled: false }] }, other.id, now),
  ).toBeNull();
  for (const id of ['foreign', 'review-demo', 'changes-demo', 'suspended-demo']) {
    expect(catalog.establishments.find((profile) => profile.id === id)).toBeUndefined();
  }
  expect(catalog.listings.find((item) => item.id === 'rice-draft')).toBeUndefined();
  expect(catalog.listings.find((item) => item.id === 'rice-hidden')).toBeUndefined();
  expect(catalog.listings.find((item) => item.id === 'rice-atacadao')?.effectivePriceInCents).toBe(
    2290,
  );
  expect(catalog.classifications.some((link) => link.businessId === foreign.id)).toBe(false);
  expect(projectCity(data, other.id, now)?.mapLocations).toEqual([]);
  expect(projectCity(data, other.id, now)?.coupons).toEqual([]);
  expect(projectCity(data, other.id, now)?.promotionalOffers).toEqual([]);
  expect(catalog.mapLocations.map(({ businessId }) => businessId)).toEqual(['atacadao']);
  expect(catalog.establishments.some((item) => item.id === 'service-rapido')).toBe(true);
});

it('aplica vigência e mantém o mesmo preço nas projeções', () => {
  const catalog = projectCity(records, PASSOS.id, now)!;
  expect(catalog.events.map(({ id }) => id)).toEqual(['dourada-fg']);
  expect(catalog.coupons.map(({ id }) => id)).toEqual(['coupon-demo']);
  expect(catalog.features.map(({ id }) => id)).toEqual(['feature-demo']);
  expect(catalog.promotionalOffers.map(({ id }) => id)).toEqual([
    'rice-promo',
    'large-pizza',
    'burger',
  ]);
  expect(catalog.promotionalOffers.find((item) => item.id === 'rice-promo')?.priceInCents).toBe(
    catalog.listings.find((item) => item.id === 'rice-atacadao')?.effectivePriceInCents,
  );
  const expired = projectCity(records, PASSOS.id, now + 3 * 86_400_000)!;
  expect(projectCity(records, PASSOS.id, now + 5 * 86_400_000)?.coupons).toEqual([]);
  expect(expired.events).toEqual([]);
  expect(expired.features).toEqual([]);
  expect(expired.promotionalOffers).toEqual([]);
  expect(expired.listings.find((item) => item.id === 'rice-atacadao')?.effectivePriceInCents).toBe(
    2490,
  );
});

it('mantém preço base se duas promoções do mesmo anúncio estiverem vigentes', () => {
  const first = records.promotions[0]!;
  const catalog = projectCity(
    { ...records, promotions: [...records.promotions, { ...first, id: 'overlap' }] },
    PASSOS.id,
    now,
  )!;
  expect(
    catalog.promotionalOffers.some((offer) => offer.id === first.id || offer.id === 'overlap'),
  ).toBe(false);
  expect(catalog.listings.find((item) => item.id === 'rice-atacadao')?.effectivePriceInCents).toBe(
    2490,
  );
});
