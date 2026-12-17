import { createDemoRecords, PASSOS } from './catalog-fixtures';
import { projectCity } from './catalog-queries';
import { filterSearch, projectSearchDocuments, searchCatalog } from './global-search';
import {
  discoverProducts,
  groupProductHits,
  listingPromotion,
  resolveProduct,
} from './product-discovery';

const now = Date.parse('2026-01-10T12:00:00Z');
const records = createDemoRecords(now);
const catalog = projectCity(records, PASSOS.id, now)!;

it('agrupa apenas identidades confirmadas e preserva anúncios avulsos de mesmo nome', () => {
  const rice = discoverProducts(catalog).filter((entry) =>
    entry.kind === 'catalogo' ? entry.id === 'rice-5kg' : entry.listing.name === 'Arroz 5kg',
  );
  expect(rice.map(({ id }) => id)).toEqual(['rice-5kg', 'rice-unconfirmed', 'rice-other']);
  const group = rice[0];
  expect(group).toMatchObject({
    kind: 'catalogo',
    lowest: 2290,
    quotes: [
      { establishmentId: 'atacadao', tied: true, isLowest: true },
      { establishmentId: 'carrefour', tied: true, isLowest: true },
    ],
  });
  expect(
    group?.kind === 'catalogo' &&
      group.listings.some(({ id, stale }) => id === 'rice-extra' && stale),
  ).toBe(true);
});

it('consolida a busca antes de paginar e usa somente anúncios do recorte para o mínimo', () => {
  const hits = filterSearch(searchCatalog(projectSearchDocuments(catalog), 'arroz'), {
    type: 'products',
    categoryId: 'supermarkets',
  });
  const grouped = groupProductHits(catalog, hits);
  expect(hits).toHaveLength(5);
  expect(grouped).toHaveLength(3);
  expect(grouped.slice(0, 1)[0]).toMatchObject({ product: { kind: 'catalogo', lowest: 2290 } });
  const filter = catalog.listings.filter(
    ({ id }) => id === 'rice-extra' || id === 'rice-carrefour',
  );
  expect(discoverProducts(catalog, filter)).toMatchObject([
    { kind: 'catalogo', lowest: 2290, quotes: [{ establishmentId: 'carrefour', isLowest: false }] },
  ]);
  const stale = filter.filter(({ stale }) => stale);
  expect(discoverProducts(catalog, stale)).toMatchObject([
    { kind: 'catalogo', lowest: undefined, quotes: [] },
  ]);
});

it('separa identidade incompatível mesmo com vínculo registrado e limita a um preço por loja', () => {
  const original = records.listings[0]!;
  const data = {
    ...records,
    listings: [
      ...records.listings,
      { ...original, id: 'incompativel', identity: { ...original.identity, quantity: 1 } },
      { ...original, id: 'mesma-loja', priceInCents: 2100 },
    ],
  };
  const current = projectCity(data, PASSOS.id, now)!;
  expect(resolveProduct(current, { kind: 'anuncio', id: 'incompativel' })).toMatchObject({
    kind: 'anuncio',
  });
  expect(resolveProduct(current, { kind: 'catalogo', id: 'rice-5kg' })).toMatchObject({
    quotes: [
      { id: 'mesma-loja', establishmentId: 'atacadao', isLowest: true },
      { establishmentId: 'carrefour', isLowest: false },
    ],
  });
});

it('usa o preço vigente, volta ao normal após a expiração e bloqueia destinos inelegíveis', () => {
  expect(listingPromotion(catalog, 'pizza')).toMatchObject({
    priceInCents: 2290,
    previousPriceInCents: 4580,
  });
  const later = projectCity(records, PASSOS.id, now + 3 * 86400000)!;
  expect(listingPromotion(later, 'pizza')).toBeUndefined();
  expect(resolveProduct(later, { kind: 'anuncio', id: 'pizza' })).toMatchObject({
    listing: { effectivePriceInCents: 4580 },
  });
  expect(resolveProduct(catalog, { kind: 'anuncio', id: 'rice-hidden' })).toBeUndefined();
  const city = { ...PASSOS, id: 'other' };
  const other = projectCity({ ...records, cities: [...records.cities, city] }, city.id, now)!;
  expect(resolveProduct(other, { kind: 'catalogo', id: 'rice-5kg' })).toBeUndefined();
  expect(discoverProducts(other, catalog.listings)).toEqual([]);
});
