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

it('fornece páginas nas três variantes para as 12 categorias do catálogo', async () => {
  const catalog = await mockCatalog.getCityCatalog('passos-mg');
  if (!catalog) throw new Error('Catálogo de Passos incompleto');

  const { categories, categoryPages } = catalog;
  expect(categories).toHaveLength(12);
  expect(categoryPages.map(({ category }) => category.id)).toEqual(categories.map(({ id }) => id));
  expect(new Set(categoryPages.map(({ slug }) => slug)).size).toBe(categories.length);
  const companies = categoryPages.filter((page) => page.variant === 'companies');
  expect(companies).toHaveLength(9);
  expect(companies.flatMap((page) => page.companies)).toHaveLength(18);
  for (const company of companies.flatMap((page) => page.companies)) {
    expect(company).toEqual({ id: expect.any(String), name: expect.any(String) });
  }

  const offerIds = new Set(
    [
      ...catalog.dailyOffers,
      ...catalog.promotionalOffers,
      ...catalog.priceHighlights,
      ...catalog.trendingOffers,
    ].map(({ id }) => id),
  );
  expect(companies.filter((page) => page.offerIds?.length).map(({ slug }) => slug)).toEqual([
    'supermercados',
    'farmacias',
    'restaurantes',
    'eletronicos',
  ]);
  for (const page of companies) {
    for (const id of page.offerIds ?? []) expect(offerIds.has(id)).toBe(true);
  }

  const services = categoryPages.filter((page) => page.variant === 'services');
  expect(services.map(({ slug }) => slug)).toEqual(['servicos', 'beleza']);
  expect(services[0]?.services.map(({ service }) => service)).toEqual([
    { priceInCents: 6500 },
    { priceInCents: 8900 },
  ]);
  expect(services[1]?.services.map(({ service }) => service)).toEqual([
    { priceInCents: 5000, rating: 4.8 },
    { priceInCents: 6000, rating: 4.7 },
    { priceInCents: 7000, rating: 4.9 },
  ]);
  expect(categoryPages.filter((page) => page.variant === 'events').map(({ slug }) => slug)).toEqual(
    ['eventos'],
  );
  expect(catalog.events.map(({ name }) => name)).toEqual(['Dourada FG']);
});
