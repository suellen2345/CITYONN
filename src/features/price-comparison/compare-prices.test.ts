import { createDemoRecords, PASSOS } from '@/services/catalog/catalog-fixtures';
import { isCurrentPrice, projectCity } from '@/services/catalog/catalog-queries';

import { comparePrices } from './compare-prices';

const now = Date.parse('2026-01-10T12:00:00Z');
const records = createDemoRecords(now);

it('exige identidade confirmada, preserva anúncios sem vínculo e marca empates', () => {
  const original = records.listings[0]!;
  const catalog = projectCity(
    {
      ...records,
      listings: [
        ...records.listings,
        { ...original, id: 'same-store' },
        {
          ...original,
          id: 'wrong-identity',
          establishmentId: 'extra',
          identity: { ...original.identity, quantity: 1 },
        },
      ],
    },
    PASSOS.id,
    now,
  )!;
  const quotes = comparePrices(catalog, records.products[0]!);
  expect(
    quotes.map(({ establishmentId, priceInCents, isLowest, tied }) => [
      establishmentId,
      priceInCents,
      isLowest,
      tied,
    ]),
  ).toEqual([
    ['atacadao', 2290, true, true],
    ['carrefour', 2290, true, true],
  ]);
  expect(catalog.listings.find((item) => item.id === 'rice-extra')?.stale).toBe(true);
  for (const id of ['rice-unconfirmed', 'rice-other', 'wrong-identity'])
    expect(catalog.listings.some((item) => item.id === id)).toBe(true);
  const single = comparePrices(catalog, records.products[1]!);
  expect(single).toHaveLength(1);
  expect(single[0]?.isLowest).toBe(false);
});

it('inclui exatamente 30 dias e exclui um milissegundo além da fronteira', () => {
  const cutoff = now - 30 * 86_400_000;
  expect(isCurrentPrice(new Date(cutoff).toISOString(), now)).toBe(true);
  expect(isCurrentPrice(new Date(cutoff - 1).toISOString(), now)).toBe(false);
  expect(isCurrentPrice(new Date(now + 1).toISOString(), now)).toBe(false);
});
