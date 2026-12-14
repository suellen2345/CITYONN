import { mockCatalog } from '@/services/catalog/mock-catalog';

import { comparePrices } from './compare-prices';

it('ordena por preço e exclui anúncios inativos ou vinculados a outro produto', async () => {
  const catalog = await mockCatalog.getCityCatalog('passos-mg');
  const product = catalog?.products[0];
  const firstListing = catalog?.listings[0];
  if (!catalog || !product || !firstListing) throw new Error('Catálogo de Passos incompleto');

  const quotes = comparePrices(
    {
      ...catalog,
      listings: [
        ...catalog.listings.toReversed(),
        { ...firstListing, id: 'inactive', priceInCents: 1, active: false },
        { ...firstListing, id: 'other', priceInCents: 1, catalogProductId: 'other' },
        { ...firstListing, id: 'unknown-store', priceInCents: 1, establishmentId: 'unknown' },
        { ...firstListing, id: 'unlinked', priceInCents: 2700, catalogProductId: undefined },
      ],
    },
    product,
  );

  expect(quotes.map(({ id, priceInCents }) => [id, priceInCents])).toEqual([
    ['rice-atacadao', 2290],
    ['rice-carrefour', 2490],
    ['rice-extra', 2650],
    ['unlinked', 2700],
  ]);
});
