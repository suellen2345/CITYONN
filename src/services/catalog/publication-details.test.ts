import { createDemoRecords, PASSOS } from './catalog-fixtures';
import { projectCity } from './catalog-queries';
import { resolveCoupon, resolveEvent, resolvePromotion } from './publication-details';

const now = Date.parse('2026-01-10T12:00:00.000Z');
const records = createDemoRecords(now);
const catalog = projectCity(records, PASSOS.id, now)!;

it('resolve promoção de produto com valores já calculados e vínculo confirmado quando disponível', () => {
  expect(resolvePromotion(catalog, 'rice-promo')).toMatchObject({
    offer: { priceInCents: 2290, previousPriceInCents: 2490, discountPercent: 8 },
    related: { kind: 'product', listing: { id: 'rice-atacadao' }, product: { id: 'rice-5kg' } },
  });
  expect(resolvePromotion(catalog, 'large-pizza')?.related).toMatchObject({
    kind: 'product',
    listing: { id: 'pizza' },
    product: undefined,
  });
});

it('liga promoção de serviço à sua modalidade e usa o preço efetivo da projeção', () => {
  const data = {
    ...records,
    promotions: [
      ...records.promotions,
      {
        ...records.promotions[0]!,
        id: 'service-promo',
        target: { kind: 'service' as const, id: 'repair-demo' },
        establishmentId: 'service-rapido',
        categoryId: 'services',
        priceInCents: 5500,
      },
    ],
  };
  const projected = projectCity(data, PASSOS.id, now)!;
  expect(resolvePromotion(projected, 'service-promo')).toMatchObject({
    offer: { priceInCents: 5500, previousPriceInCents: 6500 },
    related: {
      kind: 'service',
      service: { id: 'repair-demo', priceMode: 'from', effectivePriceInCents: 5500 },
    },
  });
});

it('remove conteúdo após a vigência e exclui publicações de outra cidade', () => {
  const other = { ...PASSOS, id: 'outra' };
  const foreign = projectCity({ ...records, cities: [...records.cities, other] }, other.id, now)!;
  expect(resolvePromotion(foreign, 'large-pizza')).toBeUndefined();
  expect(resolveCoupon(foreign, 'coupon-demo')).toBeUndefined();
  expect(resolveEvent(foreign, 'dourada-fg')).toBeUndefined();
  expect(resolvePromotion(catalog, 'pizza-expired')).toBeUndefined();
  expect(resolveCoupon(catalog, 'coupon-expired')).toBeUndefined();
  expect(resolveEvent(catalog, 'event-ended')).toBeUndefined();
  const later = projectCity(records, PASSOS.id, now + 5 * 86400000)!;
  expect(resolvePromotion(later, 'large-pizza')).toBeUndefined();
  expect(resolveCoupon(later, 'coupon-demo')).toBeUndefined();
  expect(resolveEvent(later, 'dourada-fg')).toBeUndefined();
});

it('preserva evento em andamento, código e acesso somente quando cadastrados', () => {
  expect(resolveCoupon(catalog, 'coupon-demo')?.coupon.code).toBeUndefined();
  expect(resolveEvent(catalog, 'dourada-fg')?.event.access).toBeUndefined();
  const data = {
    ...records,
    coupons: records.coupons.map((item) => ({ ...item, code: 'TESTE' })),
    events: records.events.map((item) => ({ ...item, access: 'free' as const })),
  };
  const projected = projectCity(data, PASSOS.id, now + 2 * 86400000)!;
  expect(resolveCoupon(projected, 'coupon-demo')?.coupon.code).toBe('TESTE');
  expect(resolveEvent(projected, 'dourada-fg')?.event.access).toBe('free');
});

it('oculta publicações moderadas e as de um anunciante suspenso', () => {
  const data = {
    ...records,
    profiles: records.profiles.map((item) =>
      item.id === 'restaurant-panelinha' ? { ...item, status: 'suspended' as const } : item,
    ),
    events: records.events.map((item) => ({ ...item, moderated: true })),
  };
  const projected = projectCity(data, PASSOS.id, now)!;
  expect(resolvePromotion(projected, 'large-pizza')).toBeUndefined();
  expect(resolveCoupon(projected, 'coupon-demo')).toBeUndefined();
  expect(resolveEvent(projected, 'dourada-fg')).toBeUndefined();
});
