import { mockCatalog } from './mock-catalog';

it('disponibiliza o catálogo de Passos com as três cotações do mesmo produto', async () => {
  const cities = await mockCatalog.listCities();
  expect(cities).toEqual([{ id: 'passos-mg', name: 'Passos', state: 'MG' }]);

  const catalog = await mockCatalog.getCityCatalog('passos-mg');
  const quotes = catalog?.listings.map(({ catalogProductId, priceInCents }) => [
    catalogProductId,
    priceInCents,
  ]);

  expect(quotes).toEqual([
    ['rice-5kg', 2290],
    ['rice-5kg', 2490],
    ['rice-5kg', 2650],
  ]);
});

it('não retorna ofertas de Passos ao consultar outra cidade', async () => {
  await expect(mockCatalog.getCityCatalog('unknown')).resolves.toBeNull();
});
