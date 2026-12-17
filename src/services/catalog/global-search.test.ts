import { createDemoRecords, PASSOS } from './catalog-fixtures';
import { projectCity } from './catalog-queries';
import { filterSearch, projectSearchDocuments, searchCatalog } from './global-search';

const now = Date.parse('2026-01-10T12:00:00Z');
const records = createDemoRecords(now);
const catalog = projectCity(records, PASSOS.id, now)!;
const docs = projectSearchDocuments(catalog);

it('encontra os seis tipos com os campos públicos e a normalização compartilhada', () => {
  const samples = [
    ['  Hamburguer    panelinha ', 'products', 'hamburger'],
    ['mercado santa clara', 'businesses', 'atacadao'],
    ['corte bella', 'services', 'hair-demo'],
    ['pizza grande', 'offers', 'large-pizza'],
    ['sem resgate', 'coupons', 'coupon-demo'],
    ['DOURADA  fg', 'events', 'dourada-fg'],
  ];
  for (const [term, type, id] of samples) {
    expect(searchCatalog(docs, term!).some((hit) => hit.type === type && hit.id === id)).toBe(true);
  }
  const classified = searchCatalog(docs, 'supermercados');
  expect(classified).toEqual(
    expect.arrayContaining([expect.objectContaining({ type: 'products', id: 'rice-atacadao' })]),
  );
  expect(searchCatalog(docs, '  ')).toEqual([]);
  expect(searchCatalog(docs, 'inexistente')).toEqual([]);
});

it('ordena por relevância, usa desempate estável e distingue anúncios de promoções', () => {
  const hits = searchCatalog([...docs, ...docs].reverse(), 'pizza');
  expect(hits.map(({ id }) => id)).toEqual(searchCatalog(docs, 'pizza').map(({ id }) => id));
  expect(hits.filter(({ type }) => type === 'products').map(({ id }) => id)).toEqual(['pizza']);
  expect(hits.filter(({ type }) => type === 'offers').map(({ id }) => id)).toEqual(['large-pizza']);
  const exact = searchCatalog(docs, 'restaurante panelinha');
  expect(exact[0]).toMatchObject({ type: 'businesses', id: 'restaurant-panelinha' });
});

it('combina filtros tipados com a classificação e preserva vínculos de catálogo', () => {
  const hits = searchCatalog(docs, 'arroz');
  const products = filterSearch(hits, { type: 'products', categoryId: 'supermarkets' });
  expect(products).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        entity: expect.objectContaining({
          catalogLink: { productId: 'rice-5kg', confirmed: false },
        }),
      }),
    ]),
  );
  expect(filterSearch(hits, { type: 'products', categoryId: 'restaurants' })).toEqual([]);
  expect(filterSearch(hits, { type: 'offers', categoryId: 'supermarkets' })).toHaveLength(1);
});

it('usa apenas a projeção pública da cidade e reflete a expiração', () => {
  expect(searchCatalog(docs, 'comercio suspenso')).toEqual([]);
  const ids = searchCatalog(docs, 'arroz').map(({ id }) => id);
  expect(ids).not.toContain('rice-hidden');
  expect(ids).not.toContain('rice-draft');
  const other = { ...PASSOS, id: 'outra' };
  const empty = projectCity({ ...records, cities: [...records.cities, other] }, other.id, now)!;
  expect(searchCatalog(projectSearchDocuments(empty), 'arroz')).toEqual([]);
  const later = projectCity(records, PASSOS.id, now + 6 * 86400000)!;
  const expired = projectSearchDocuments(later);
  for (const [term, id] of [
    ['pizza', 'large-pizza'],
    ['dourada', 'dourada-fg'],
    ['desconto', 'coupon-demo'],
  ]) {
    expect(searchCatalog(expired, term!).some((hit) => hit.id === id)).toBe(false);
  }
});
