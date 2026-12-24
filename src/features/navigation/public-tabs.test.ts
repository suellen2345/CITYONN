import { categoryDestination } from '@/features/categories/category-destination';
import { launchCatalogData } from '@/services/catalog/mock-catalog';

import { PUBLIC_TABS, publicDetailPath } from './public-tabs';

it('mantém exatamente as cinco abas públicas na ordem aprovada', () => {
  expect(PUBLIC_TABS.map(({ label }) => label)).toEqual([
    'Início',
    'Explorar',
    'Ofertas',
    'Mapa',
    'Mais',
  ]);
});

it('resolve as doze categorias pela pilha de Explorar, inclusive Beleza', () => {
  const { catalog } = launchCatalogData;
  expect(catalog.categories).toHaveLength(12);
  for (const category of catalog.categories) {
    expect(categoryDestination(catalog, category.id, ['(tabs)', '(explorar)'])).toEqual({
      pathname: '/(publico)/(tabs)/(explorar)/categorias/[slug]',
      params: { slug: category.slug },
    });
  }
  expect(categoryDestination(catalog, 'inexistente', ['(tabs)', '(explorar)'])).toBeUndefined();
});

it('abre detalhes na pilha de origem e usa Explorar fora das abas', () => {
  for (const { name } of PUBLIC_TABS) {
    expect(
      publicDetailPath(['(tabs)', name, 'categorias', '[slug]'], 'estabelecimentos/[id]'),
    ).toBe('/(publico)/(tabs)/' + name + '/estabelecimentos/[id]');
  }
  expect(publicDetailPath(['busca'], 'eventos/[id]')).toBe(
    '/(publico)/(tabs)/(explorar)/eventos/[id]',
  );
});
