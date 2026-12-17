import {
  CATEGORY_PHOTOS,
  OFFER_PHOTOS,
  PRODUCT_PHOTOS,
  SHOWCASE_PHOTOS,
} from '@/constants/catalog-photos';
import { resolveContact } from '@/utils/contact-destination';

import { PASSOS } from './catalog-fixtures';
import { comparePrices, projectCity, sameIdentity } from './catalog-queries';
import { createCommercialDemoRecords } from './commercial-demo';
import { filterSearch, projectSearchDocuments, searchCatalog } from './global-search';

const epoch = Date.parse('2026-12-17T14:00:00Z');
const day = 86_400_000;
const records = createCommercialDemoRecords(epoch);
const project = (now = epoch) => {
  const catalog = projectCity(records, PASSOS.id, now);
  if (!catalog) throw new Error('Catálogo demonstrativo indisponível');
  return catalog;
};

test('preserva IDs únicos, cidade, responsáveis, subcategorias e canais seguros', () => {
  for (const collection of [
    records.cities,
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
  expect(records.cities).toEqual([PASSOS]);
  const profiles = new Set(records.profiles.map(({ id }) => id));
  const categories = new Set(records.categories.map(({ id }) => id));
  const subcategories = new Map(
    records.subcategories.map(({ id, categoryId }) => [id, categoryId]),
  );
  const publications = [
    ...records.listings,
    ...records.services,
    ...records.promotions,
    ...records.coupons,
    ...records.events,
  ];
  for (const { businessId, categoryId, subcategoryId } of records.classifications) {
    expect(profiles.has(businessId)).toBe(true);
    expect(categories.has(categoryId)).toBe(true);
    if (subcategoryId) expect(subcategories.get(subcategoryId)).toBe(categoryId);
  }
  for (const { establishmentId, categoryId, subcategoryId } of publications) {
    expect(
      records.classifications.some(
        (entry) =>
          entry.businessId === establishmentId &&
          entry.categoryId === categoryId &&
          (!entry.subcategoryId || entry.subcategoryId === subcategoryId),
      ),
    ).toBe(true);
    if (subcategoryId) expect(subcategories.get(subcategoryId)).toBe(categoryId);
  }
  for (const profile of records.profiles) {
    expect(profile.cityId).toBe(PASSOS.id);
    if (profile.status === 'approved')
      expect(
        records.contacts.some((contact) => contact.businessId === profile.id && contact.public),
      ).toBe(true);
  }
  for (const contact of records.contacts) {
    expect(profiles.has(contact.businessId)).toBe(true);
    expect(contact.demo).toBe(true);
    expect(resolveContact(contact)).toMatchObject({ demo: true, destination: undefined });
    expect(contact.value).toMatch(/(?:\.invalid$|^\+55 00 0)/);
  }
  for (const location of records.locations) {
    expect(profiles.has(location.businessId)).toBe(true);
    expect(location.address).toMatch(/fictício/);
    expect(Math.abs(location.latitude)).toBeLessThan(90);
    expect(Math.abs(location.longitude)).toBeLessThan(180);
  }
});

test('vincula identidades coerentes e mantém comparações com empate, menor preço e preços antigos', () => {
  const listings = new Set<string>();
  for (const listing of records.listings) {
    expect(listing.priceInCents).toBeGreaterThan(0);
    expect(Date.parse(listing.priceConfirmedAt)).toBeLessThanOrEqual(epoch);
    if (!listing.catalogLink) continue;
    const product = records.products.find(({ id }) => id === listing.catalogLink?.productId);
    expect(product && sameIdentity(product, listing.identity)).toBe(true);
    if (!listing.catalogLink.confirmed || listing.moderated || listing.status !== 'published')
      continue;
    const key = listing.establishmentId + '/' + product?.id;
    expect(listings.has(key)).toBe(false);
    listings.add(key);
  }
  const catalog = project();
  const compare = (id: string) => {
    const product = catalog.products.find((item) => item.id === id);
    if (!product) throw new Error('Identidade ausente: ' + id);
    return comparePrices(catalog, product);
  };
  expect(compare('milk-1l')).toHaveLength(4);
  expect(compare('milk-1l').filter(({ isLowest }) => isLowest)).toHaveLength(1);
  expect(compare('rice-5kg').filter(({ tied }) => tied)).toHaveLength(2);
  expect(compare('tv-55')).toHaveLength(1);
  expect(compare('stool')).toEqual([]);
  expect(catalog.listings.find(({ id }) => id === 'rice-extra')?.stale).toBe(true);
});

test('preserva vigências, valores, mídias e curadoria', () => {
  const dated = [...records.promotions, ...records.coupons, ...records.events, ...records.features];
  for (const item of dated) {
    const start = Date.parse(item.startsAt);
    const end = Date.parse(item.endsAt);
    expect(start).toBeLessThan(end);
    if (item.endedAt) {
      expect(Date.parse(item.endedAt)).toBeGreaterThanOrEqual(start);
      expect(Date.parse(item.endedAt)).toBeLessThan(end);
    }
  }
  for (const promotion of records.promotions) {
    const collection = promotion.target.kind === 'product' ? records.listings : records.services;
    const target = collection.find(({ id }) => id === promotion.target.id);
    expect(target).toMatchObject({
      establishmentId: promotion.establishmentId,
      categoryId: promotion.categoryId,
    });
    expect(target?.priceInCents).toBeGreaterThan(promotion.priceInCents);
    expect(
      records.promotions.filter(
        (other) =>
          other.id !== promotion.id &&
          other.target.kind === promotion.target.kind &&
          other.target.id === promotion.target.id &&
          other.startsAt < promotion.endsAt &&
          promotion.startsAt < other.endsAt,
      ),
    ).toEqual([]);
  }
  for (const service of records.services) {
    if (service.priceMode === 'quote') expect(service.priceInCents).toBeUndefined();
    else expect(service.priceInCents).toBeGreaterThan(0);
  }
  const media: Readonly<Partial<Record<string, unknown>>> = {
    ...CATEGORY_PHOTOS,
    ...OFFER_PHOTOS,
    ...PRODUCT_PHOTOS,
    ...SHOWCASE_PHOTOS,
  };
  for (const item of [
    ...records.profiles,
    ...records.products,
    ...records.listings,
    ...records.services,
    ...records.promotions,
    ...records.events,
  ]) {
    if (item.media) expect(media[item.media.id]).toBeDefined();
    if ('cover' in item && item.cover) expect(media[item.cover.id]).toBeDefined();
  }
  for (const feature of records.features) {
    const targets = {
      promotion: records.promotions,
      event: records.events,
      profile: records.profiles,
    };
    expect(feature.cityId).toBe(PASSOS.id);
    expect(targets[feature.target.kind].some(({ id }) => id === feature.target.id)).toBe(true);
  }
  const catalog = project();
  expect(catalog.features.map(({ id }) => id)).toEqual([
    'feature-demo',
    'feature-ipe',
    'feature-market',
  ]);
  expect(catalog.events.some(({ id }) => id === 'mostra-agora')).toBe(true);
  expect(catalog.upcomingEvents.some(({ id }) => id === 'mostra-agora')).toBe(false);
  expect(catalog.coupons.some(({ id }) => id === 'cupom-pote')).toBe(false);
  expect(catalog.promotionalOffers.some(({ id }) => id === 'promo-paint')).toBe(false);
  expect(project(epoch + 3 * day).promotionalOffers.some(({ id }) => id === 'promo-milk')).toBe(
    false,
  );
  expect(project(epoch + 3 * day).promotionalOffers.some(({ id }) => id === 'promo-soap')).toBe(
    true,
  );
  expect(
    project(epoch + 28 * day).listings.find(({ id }) => id === 'milk-1l-atacadao')?.stale,
  ).toBe(false);
  expect(
    project(epoch + 28 * day + 1).listings.find(({ id }) => id === 'milk-1l-atacadao')?.stale,
  ).toBe(true);
});

test('projeta as doze categorias e resultados suficientes para navegar por duas páginas de produtos', () => {
  const catalog = project();
  const categories = new Set(catalog.classifications.map(({ categoryId }) => categoryId));
  expect(categories).toEqual(new Set(records.categories.map(({ id }) => id)));
  expect(new Set(catalog.services.map(({ priceMode }) => priceMode))).toEqual(
    new Set(['fixed', 'from', 'quote']),
  );
  const results = searchCatalog(projectSearchDocuments(catalog), 'papel');
  expect(new Set(results.map(({ type }) => type)).size).toBeGreaterThan(2);
  const products = filterSearch(results, { type: 'products' });
  expect(products.length).toBeGreaterThan(12);
});
