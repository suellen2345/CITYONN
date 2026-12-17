import { createDemoRecords, PASSOS } from '@/services/catalog/catalog-fixtures';
import { projectCity } from '@/services/catalog/catalog-queries';

import { resolveCategoryContent } from './category-content';

const now = Date.parse('2026-01-10T12:00:00Z');
const records = createDemoRecords(now);

it('resolve os quatro modelos pela configuração das 12 categorias', () => {
  const catalog = projectCity(records, PASSOS.id, now)!;
  const expected = {
    commerce: [
      'supermarkets',
      'stores',
      'pharmacies',
      'pet-shops',
      'construction',
      'fashion',
      'electronics',
      'furniture',
    ],
    food: ['restaurants'],
    services: ['services', 'beauty'],
    events: ['events'],
  };
  for (const [model, ids] of Object.entries(expected)) {
    expect(
      catalog.categories
        .filter((category) => category.model === model)
        .map(({ id }) => id)
        .sort(),
    ).toEqual([...ids].sort());
  }
  const renamed = {
    ...catalog,
    categories: catalog.categories.map((category) =>
      category.id === 'beauty' ? { ...category, slug: 'novo-slug' } : category,
    ),
  };
  expect(resolveCategoryContent(renamed, 'novo-slug')?.category.model).toBe('services');
  expect(resolveCategoryContent(renamed, 'beleza')).toBeUndefined();
});

it('mantém publicações na própria categoria e produtos avulsos no catálogo público', () => {
  const catalog = projectCity(records, PASSOS.id, now)!;
  const shopping = resolveCategoryContent(catalog, 'supermercados')!;
  expect(shopping.products.map(({ id }) => id)).toContain('rice-unconfirmed');
  expect(shopping.products.map(({ id }) => id)).not.toContain('rice-hidden');
  expect(shopping.products.map(({ id }) => id)).not.toContain('hamburger');
  const food = resolveCategoryContent(catalog, 'restaurantes')!;
  expect(food.products.map(({ id }) => id)).toEqual(['pizza', 'hamburger']);
  expect(food.events).toEqual([]);
  expect(food.offers.map(({ id }) => id)).toEqual(['large-pizza', 'burger']);
});

it('isola cidade e categoria desabilitada e mantém profissionais sem endereço', () => {
  const city = { ...PASSOS, id: 'cidade-teste' };
  const data = {
    ...records,
    cities: [...records.cities, city],
    categories: records.categories.map((category) =>
      category.id === 'beauty' ? { ...category, enabled: false } : category,
    ),
  };
  const local = projectCity(data, PASSOS.id, now)!;
  const empty = projectCity(data, city.id, now)!;
  expect(resolveCategoryContent(local, 'beleza')).toBeUndefined();
  expect(resolveCategoryContent(empty, 'restaurantes')).toMatchObject({
    products: [],
    profiles: [],
    offers: [],
  });
  const services = resolveCategoryContent(local, 'servicos')!;
  expect(services.profiles).toContainEqual(
    expect.objectContaining({ id: 'service-rapido', kind: 'professional' }),
  );
  expect(local.mapLocations.some(({ businessId }) => businessId === 'service-rapido')).toBe(false);
});

it('usa apenas eventos futuros e mantém a ordem cronológica da consulta', () => {
  const original = records.events.find(({ id }) => id === 'dourada-fg')!;
  const earlier = { ...original, id: 'earlier', startsAt: new Date(now + 60_000).toISOString() };
  const catalog = projectCity(
    { ...records, events: [...records.events, earlier] },
    PASSOS.id,
    now,
  )!;
  expect(resolveCategoryContent(catalog, 'eventos')?.events.map(({ id }) => id)).toEqual([
    'earlier',
    'dourada-fg',
  ]);
});
