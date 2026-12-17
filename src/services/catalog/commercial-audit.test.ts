import { filterCategory, EMPTY_FILTERS } from '@/features/categories/category-filters';
import { resolveCategoryContent } from '@/features/categories/category-content';
import { selectHomeContent } from '@/features/home/home-content';

import { createDemoRecords, PASSOS } from './catalog-fixtures';
import { comparePrices, projectCity } from './catalog-queries';
import { projectSearchDocuments, searchCatalog } from './global-search';
import { discoverProducts, resolveProduct } from './product-discovery';
import { resolveCoupon, resolveEvent, resolvePromotion } from './publication-details';

const epoch = Date.parse('2026-01-10T12:00:00Z');
const records = createDemoRecords(epoch);
const at = (offset: number) => new Date(epoch + offset).toISOString();
const period = { startsAt: at(-1), endsAt: at(60_000) };
const read = (data = records, now = epoch) => projectCity(data, PASSOS.id, now)!;

it('rejeita conflito ativo sem escolher vencedor, permite limite adjacente e anúncios distintos', () => {
  const original = records.promotions[0]!;
  const exact = { ...original, ...period };
  const next = {
    ...original,
    id: 'next',
    startsAt: period.endsAt,
    endsAt: at(120_000),
    priceInCents: 2000,
  };
  const concurrent = { ...records.promotions[1]!, ...period };
  const data = { ...records, promotions: [exact, next, concurrent] };
  expect(read(data).promotionalOffers.map(({ id }) => id)).toEqual([exact.id, concurrent.id]);
  expect(read(data, epoch + 60_000).promotionalOffers.map(({ id }) => id)).toEqual(['next']);
  const conflict = read({ ...data, promotions: [...data.promotions, { ...exact, id: 'overlap' }] });
  expect(conflict.promotionalOffers.map(({ id }) => id)).toEqual([concurrent.id]);
  expect(resolveProduct(conflict, { kind: 'anuncio', id: 'rice-atacadao' })).toMatchObject({
    listing: { effectivePriceInCents: 2490 },
  });
});

it('encerra antecipadamente promoção, cupom e evento e retira o destaque dependente', () => {
  const stop = { ...period, endedAt: at(1000) };
  const data = {
    ...records,
    promotions: records.promotions.map((item) =>
      item.id === 'large-pizza' ? { ...item, ...stop } : item,
    ),
    coupons: records.coupons.map((item) =>
      item.id === 'coupon-demo' ? { ...item, ...stop } : item,
    ),
    events: records.events.map((item) => (item.id === 'dourada-fg' ? { ...item, ...stop } : item)),
  };
  const before = read(data, epoch + 999),
    after = read(data, epoch + 1000);
  expect(resolvePromotion(before, 'large-pizza')).toBeTruthy();
  expect(resolveCoupon(before, 'coupon-demo')).toBeTruthy();
  expect(resolveEvent(before, 'dourada-fg')).toBeTruthy();
  expect(resolvePromotion(after, 'large-pizza')).toBeUndefined();
  expect(resolveCoupon(after, 'coupon-demo')).toBeUndefined();
  expect(resolveEvent(after, 'dourada-fg')).toBeUndefined();
  expect(
    selectHomeContent(after).highlights.some(
      (item) => item.kind === 'promotion' && item.offer.id === 'large-pizza',
    ),
  ).toBe(false);
  expect(resolveProduct(after, { kind: 'anuncio', id: 'pizza' })).toMatchObject({
    listing: { effectivePriceInCents: 4580 },
  });
});

it('isola a moderação no item, elimina promoção dependente e preserva outras publicações', () => {
  const data = {
    ...records,
    listings: records.listings.map((item) =>
      item.id === 'pizza' ? { ...item, moderated: true } : item,
    ),
  };
  const catalog = read(data);
  expect(resolveProduct(catalog, { kind: 'anuncio', id: 'pizza' })).toBeUndefined();
  expect(resolvePromotion(catalog, 'large-pizza')).toBeUndefined();
  expect(searchCatalog(projectSearchDocuments(catalog), 'pizza')).toEqual([]);
  expect(catalog.establishments.some(({ id }) => id === 'restaurant-panelinha')).toBe(true);
  expect(resolvePromotion(catalog, 'burger')).toBeTruthy();
  expect(resolveCoupon(catalog, 'coupon-demo')).toBeTruthy();
});

it('confirma o mesmo preço sem mudar valor nem contornar moderação', () => {
  const cutoff = epoch - 30 * 86400000;
  const group = records.products[0]!;
  const data = {
    ...records,
    listings: records.listings.map((item) =>
      item.id === 'rice-atacadao'
        ? { ...item, priceConfirmedAt: new Date(cutoff).toISOString() }
        : item,
    ),
  };
  expect(comparePrices(read(data), group).map(({ id }) => id)).toContain('rice-atacadao');
  expect(comparePrices(read(data, epoch + 1), group).map(({ id }) => id)).not.toContain(
    'rice-atacadao',
  );
  const confirmed = {
    ...data,
    listings: data.listings.map((item) =>
      item.id === 'rice-atacadao' ? { ...item, priceConfirmedAt: at(1) } : item,
    ),
  };
  expect(
    comparePrices(read(confirmed, epoch + 1), group).find(({ id }) => id === 'rice-atacadao')
      ?.priceInCents,
  ).toBe(2290);
  const hidden = {
    ...confirmed,
    listings: confirmed.listings.map((item) =>
      item.id === 'rice-atacadao' ? { ...item, moderated: true } : item,
    ),
  };
  expect(comparePrices(read(hidden, epoch + 1), group).map(({ id }) => id)).not.toContain(
    'rice-atacadao',
  );
});

it('apresenta apenas o preço efetivo do recorte nas projeções e preserva a oferta única', () => {
  const catalog = read();
  const id = 'rice-promo';
  const listing = 'rice-atacadao';
  const content = resolveCategoryContent(catalog, 'supermercados')!;
  expect(selectHomeContent(catalog).offers.find((offer) => offer.id === id)?.priceInCents).toBe(
    2290,
  );
  expect(content.offers.find((offer) => offer.id === id)?.priceInCents).toBe(2290);
  expect(
    searchCatalog(projectSearchDocuments(catalog), 'arroz').find(
      (hit) => hit.type === 'offers' && hit.id === id,
    )?.entity,
  ).toMatchObject({ priceInCents: 2290 });
  expect(resolvePromotion(catalog, id)?.offer.priceInCents).toBe(2290);
  expect(resolveProduct(catalog, { kind: 'anuncio', id: listing })).toMatchObject({
    listing: { effectivePriceInCents: 2290 },
  });
  const filtered = content.products.filter(({ id }) => id === listing);
  expect(discoverProducts(catalog, filtered)).toMatchObject([
    { lowest: 2290, quotes: [{ id: listing, isLowest: false }] },
  ]);
});

it('serviço sob consulta ignora valor numérico residual e não recebe promoção', () => {
  const base = records.promotions[0]!;
  const data = {
    ...records,
    services: records.services.map((item) =>
      item.id === 'repair-demo' ? { ...item, priceMode: 'quote' as const } : item,
    ),
    promotions: [
      ...records.promotions,
      {
        ...base,
        id: 'repair-sale',
        categoryId: 'services',
        establishmentId: 'service-rapido',
        target: { kind: 'service' as const, id: 'repair-demo' },
        priceInCents: 100,
      },
    ],
  };
  const catalog = read(data);
  expect(resolvePromotion(catalog, 'repair-sale')).toBeUndefined();
  expect(
    catalog.services.find(({ id }) => id === 'repair-demo')?.effectivePriceInCents,
  ).toBeUndefined();
});

it('mantém o evento em andamento na agenda até o instante exato do fim', () => {
  const event = records.events.find(({ id }) => id === 'dourada-fg')!;
  const started = read(records, Date.parse(event.startsAt));
  const content = resolveCategoryContent(started, 'eventos')!;
  expect(
    filterCategory(
      content,
      { ...EMPTY_FILTERS, period: 'today' },
      'events',
      PASSOS.timezone,
      started.projectedAt,
    ).events.map(({ id }) => id),
  ).toEqual([event.id]);
  const still = read(records, Date.parse(event.startsAt) + 1);
  expect(resolveCategoryContent(still, 'eventos')?.events.map(({ id }) => id)).toEqual([event.id]);
  expect(selectHomeContent(still).events).toEqual([]);
  expect(resolveEvent(read(records, Date.parse(event.endsAt)), event.id)).toBeUndefined();
});

it('elimina duplicações de destaque após ordenar e descarta referências externas e expiradas', () => {
  const original = records.features[0]!;
  const data = {
    ...records,
    features: [
      original,
      { ...original, id: 'duplicate', order: -1 },
      { ...original, id: 'foreign', cityId: 'outra', order: -2 },
      { ...original, id: 'expirado', endsAt: at(0), order: -3 },
    ],
  };
  expect(read(data).features.map(({ id }) => id)).toEqual(['duplicate']);
  expect(selectHomeContent(read(data)).highlights).toHaveLength(1);
});

it('rejeita classificação desabilitada e preserva endereço público somente de perfil elegível', () => {
  const sub = records.subcategories.find(({ categoryId }) => categoryId === 'supermarkets')!;
  const data = {
    ...records,
    subcategories: records.subcategories.map((item) =>
      item.id === sub.id ? { ...item, enabled: false } : item,
    ),
    classifications: records.classifications.map((item) =>
      item.businessId === 'atacadao' ? { ...item, subcategoryId: sub.id } : item,
    ),
  };
  const projected = read(data);
  expect(projected.establishments.some(({ id }) => id === 'atacadao')).toBe(false);
  expect(projected.mapLocations).toEqual([]);
  expect(resolvePromotion(projected, 'rice-promo')).toBeUndefined();
});
