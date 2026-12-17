import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useCatalogCity } from '@/features/location/catalog-city';
import { LocationScreen } from '@/features/location/location-screen';
import { MoreScreen } from '@/features/more/more-screen';
import { OffersScreen } from '@/features/offers/offers-screen';
import { ExploreScreen } from '@/features/navigation/explore-screen';
import { createDemoRecords, PASSOS } from '@/services/catalog/catalog-fixtures';
import { projectCity } from '@/services/catalog/catalog-queries';

import { HomeScreen } from './home-screen';

const mockNavigate = jest.fn();
let mockTab: string | undefined;
const mockSetParams = jest.fn();
const mockSegments: string[] = ['(tabs)', '(inicio)'];
jest.mock('expo-router', () => ({
  useRouter: () => ({
    navigate: mockNavigate,
    push: mockNavigate,
    setParams: mockSetParams,
  }),
  useLocalSearchParams: () => ({ aba: mockTab }),
  useSegments: () => mockSegments,
  useScrollToTop: jest.fn(),
}));
jest.mock('expo-router/react-navigation', () => ({ useIsFocused: () => true }));
jest.mock('@/constants/catalog-photos', () => ({
  OFFER_PHOTOS: {},
  PRODUCT_PHOTOS: {},
  SHOWCASE_PHOTOS: {},
}));
jest.mock('@/features/location/catalog-city', () => ({ useCatalogCity: jest.fn() }));

const now = Date.parse('2026-01-10T12:00:00Z');
const records = createDemoRecords(now);
const catalog = projectCity(records, PASSOS.id, now);
if (!catalog) throw new Error('Catálogo de teste indisponível.');

function renderScreen(component: React.ReactElement) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      {component}
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  mockTab = undefined;
  mockSetParams.mockReset();
  mockNavigate.mockClear();
  mockSegments[1] = '(inicio)';
  jest.mocked(useCatalogCity).mockReturnValue({ city: PASSOS, catalog, selectCity: jest.fn() });
});

it('limita as categorias da Home e abre destinos reais para catálogo e conteúdo', async () => {
  await renderScreen(<HomeScreen />);
  expect(screen.queryByRole('button', { name: 'Beleza' })).toBeNull();
  expect(screen.queryByText('Evento encerrado')).toBeNull();
  expect(screen.queryByText('Comércio suspenso')).toBeNull();
  expect(screen.getAllByText('Pizza Grande')).toHaveLength(1);
  expect(screen.getAllByText('Restaurante Panelinha')).toHaveLength(2);

  for (const [label, path] of [
    ['Explorar a cidade', '/explorar'],
    ['Ver todas as categorias', '/explorar'],
    ['Ver ofertas', '/ofertas-e-cupons'],
    ['Mapa da cidade', '/mapa'],
    ['Comparar preços', '/comparacao-de-preco'],
    ['Busca global (em preparação)', '/busca'],
  ]) {
    await fireEvent.press(screen.getByRole('button', { name: label }));
    expect(mockNavigate).toHaveBeenLastCalledWith(path);
  }
  await fireEvent.press(screen.getByRole('button', { name: 'Supermercados' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(tabs)/(inicio)/categorias/[slug]',
    params: { slug: 'supermercados' },
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Ofertas de Restaurantes' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(tabs)/(inicio)/ofertas-da-categoria/[slug]',
    params: { slug: 'restaurantes' },
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Ver detalhes de Dourada FG' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(tabs)/(inicio)/eventos/[id]',
    params: { id: 'dourada-fg' },
  });
}, 15_000);

it('omite destaques e eventos vazios sem mostrar conteúdo da cidade anterior', async () => {
  const city = { ...PASSOS, id: 'teste', name: 'Cidade de teste' };
  const empty = projectCity({ ...records, cities: [...records.cities, city] }, city.id, now);
  if (!empty) throw new Error('Cidade de teste indisponível.');
  jest.mocked(useCatalogCity).mockReturnValue({ city, catalog: empty, selectCity: jest.fn() });
  await renderScreen(<HomeScreen />);
  expect(screen.queryByText('Destaques da cidade')).toBeNull();
  expect(screen.queryByText('Próximos eventos')).toBeNull();
  expect(screen.queryByText('Pizza Grande')).toBeNull();
  expect(screen.getByText('Ainda não há anunciantes disponíveis nesta cidade.')).toBeTruthy();
});

it('Explorar abre as doze categorias, a agenda e um perfil na sua pilha', async () => {
  mockSegments[1] = '(explorar)';
  await renderScreen(<ExploreScreen />);
  expect(catalog.categories).toHaveLength(12);
  for (const category of catalog.categories) {
    await fireEvent.press(screen.getByRole('button', { name: category.name }));
    expect(mockNavigate).toHaveBeenLastCalledWith({
      pathname: '/(tabs)/(explorar)/categorias/[slug]',
      params: { slug: category.slug },
    });
  }
  await fireEvent.press(screen.getByRole('button', { name: 'Agenda de eventos' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(tabs)/(explorar)/categorias/[slug]',
    params: { slug: 'eventos' },
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Mercado Santa Clara' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(tabs)/(explorar)/estabelecimentos/[id]',
    params: { id: 'atacadao' },
  });
});

it('preserva o filtro de Ofertas ao consultar Cupons e distingue a busca sem resultados', async () => {
  function Harness() {
    const [, setTab] = useState<string>();
    mockSetParams.mockImplementation(({ aba }: { aba: string }) => {
      mockTab = aba;
      setTab(aba);
    });
    return <OffersScreen />;
  }
  await renderScreen(<Harness />);
  await fireEvent.press(screen.getByText('Filtros e ordenação'));
  await fireEvent.press(screen.getByText('Restaurantes'));
  expect(screen.getByText('Pizza Grande')).toBeTruthy();
  expect(screen.queryByText('Arroz 5kg')).toBeNull();
  await fireEvent.press(screen.getByText('Mercado Santa Clara'));
  expect(screen.getByText('Nenhum resultado com estes filtros.')).toBeTruthy();
  await fireEvent.press(screen.getByRole('tab', { name: 'Cupons' }));
  expect(screen.getByText('10% de desconto')).toBeTruthy();
  expect(screen.queryByText('5% de desconto')).toBeNull();
  await fireEvent.press(screen.getByRole('tab', { name: 'Ofertas' }));
  expect(screen.getByText('Nenhum resultado com estes filtros.')).toBeTruthy();
  await fireEvent.press(screen.getByText('Limpar filtros'));
  expect(screen.getByText('Arroz 5kg')).toBeTruthy();
});

it('abre somente perfis com localização pública na pilha do Mapa', async () => {
  mockSegments[1] = '(mapa)';
  await renderScreen(<LocationScreen />);
  expect(screen.queryByText('Conserto Rápido')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Mercado Santa Clara' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(tabs)/(mapa)/estabelecimentos/[id]',
    params: { id: 'atacadao' },
  });
});

it('organiza os destinos empresariais e institucionais em Mais', async () => {
  await renderScreen(<MoreScreen />);
  for (const [label, path] of [
    ['Quero anunciar', '/cadastro-de-empresa'],
    ['Área do anunciante', '/entrar'],
    ['Ajuda e suporte', '/ajuda-e-suporte'],
    ['Sobre o CITYONN', '/sobre'],
  ]) {
    await fireEvent.press(screen.getByText(label));
    expect(mockNavigate).toHaveBeenLastCalledWith(path);
  }
  await fireEvent.press(screen.getByText('Política de privacidade'));
  expect(
    screen.getByText('O documento oficial ainda não está disponível no aplicativo.'),
  ).toBeTruthy();
});
