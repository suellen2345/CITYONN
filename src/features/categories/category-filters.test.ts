import { createDemoRecords, PASSOS } from '@/services/catalog/catalog-fixtures';
import { projectCity } from '@/services/catalog/catalog-queries';
import { matchesSearch } from '@/utils/search-match';

import { resolveCategoryContent } from './category-content';
import { EMPTY_FILTERS, filterCategory, inEventPeriod, parsePrice } from './category-filters';

const now = Date.parse('2026-01-10T12:00:00Z');
const records = createDemoRecords(now);
const catalog = projectCity(records, PASSOS.id, now)!;
const tz = PASSOS.timezone;

it('normaliza caixa, acentos e espaços e busca somente na categoria projetada', () => {
  expect(matchesSearch('  HAMBÚRGUER   panelinha ', ['Hamburguer', 'Restaurante Panelinha'])).toBe(
    true,
  );
  const grocery = resolveCategoryContent(catalog, 'supermercados')!;
  expect(
    filterCategory(grocery, { ...EMPTY_FILTERS, query: 'hamburguer' }, 'products', tz, now)
      .products,
  ).toEqual([]);
  const food = resolveCategoryContent(catalog, 'restaurantes')!;
  expect(
    filterCategory(
      food,
      { ...EMPTY_FILTERS, query: 'HAMBURGUER' },
      'products',
      tz,
      now,
    ).products.map(({ id }) => id),
  ).toEqual(['hamburger']);
});

it('combina busca, classificação, anunciante, promoção e faixa pelo preço efetivo', () => {
  const grocery = resolveCategoryContent(catalog, 'supermercados')!;
  const products = grocery.products.map((item) =>
    item.id === 'rice-atacadao' ? { ...item, subcategoryId: 'mercearia' } : item,
  );
  const result = filterCategory(
    { ...grocery, products },
    {
      query: ' arroz ',
      subcategories: ['mercearia'],
      advertiser: 'atacadao',
      onlyOffers: true,
      max: '23,00',
      order: true,
    },
    'products',
    tz,
    now,
  );
  expect(
    result.products.map(({ id, effectivePriceInCents }) => [id, effectivePriceInCents]),
  ).toEqual([['rice-atacadao', 2290]]);
  const ordered = filterCategory(
    grocery,
    { ...EMPTY_FILTERS, order: true },
    'products',
    tz,
    now,
  ).products;
  expect(ordered.map(({ effectivePriceInCents }) => effectivePriceInCents)).toEqual(
    ordered.map(({ effectivePriceInCents }) => effectivePriceInCents).sort((a, b) => a - b),
  );
  expect(parsePrice('12,30')).toBe(1230);
  expect(parsePrice('12,300')).toBeUndefined();
});

it('distingue atendimento e modalidade, mantendo sob consulta fora de faixas numéricas', () => {
  const content = resolveCategoryContent(catalog, 'servicos')!;
  const sample = content.services[0]!;
  const services = [
    { ...sample, attendance: ['remote'] as const },
    { ...sample, id: 'quote', priceMode: 'quote' as const, attendance: ['onsite'] as const },
  ];
  const scoped = { ...content, services };
  expect(
    filterCategory(
      scoped,
      { ...EMPTY_FILTERS, attendance: 'remote', max: '100' },
      'services',
      tz,
      now,
    ).services.map(({ id }) => id),
  ).toEqual([sample.id]);
  expect(
    filterCategory(
      scoped,
      { ...EMPTY_FILTERS, priceMode: 'quote', max: '100' },
      'services',
      tz,
      now,
    ).services,
  ).toEqual([]);
  expect(
    filterCategory(
      scoped,
      { ...EMPTY_FILTERS, priceMode: 'quote' },
      'services',
      tz,
      now,
    ).services.map(({ id }) => id),
  ).toEqual(['quote']);
  expect(
    filterCategory(scoped, { ...EMPTY_FILTERS, max: '0' }, 'profiles', tz, now).profiles.some(
      ({ id }) => id === 'service-rapido',
    ),
  ).toBe(true);
});

it('usa dias locais nos períodos e exclui ingresso desconhecido e evento encerrado', () => {
  const content = resolveCategoryContent(catalog, 'eventos')!;
  const sample = content.events[0]!;
  const start = '2026-01-11T01:30:00Z';
  expect(inEventPeriod(start, 'today', tz, now)).toBe(true);
  expect(inEventPeriod(start, 'weekend', tz, now)).toBe(true);
  const events = [
    { ...sample, id: 'free', startsAt: start, access: 'free' as const },
    { ...sample, id: 'unknown', startsAt: start },
    {
      ...sample,
      id: 'ended',
      startsAt: '2026-01-09T01:00:00Z',
      endsAt: '2026-01-10T01:00:00Z',
      access: 'free' as const,
    },
  ];
  expect(
    filterCategory(
      { ...content, events },
      { ...EMPTY_FILTERS, free: true, period: 'today' },
      'events',
      tz,
      now,
    ).events.map(({ id }) => id),
  ).toEqual(['free']);
});
