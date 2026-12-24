import { useState } from 'react';
import { Pressable } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ServiceDetailScreen } from '@/features/business/service-detail-screen';
import { EstablishmentDetailScreen } from '@/features/categories/establishment-detail-screen';
import { CategoryScreen } from '@/features/categories/category-screen';
import { useCatalogCity } from '@/features/location/catalog-city';
import { LocationScreen } from '@/features/location/location-screen';
import { MoreScreen } from '@/features/more/more-screen';
import { OffersScreen } from '@/features/offers/offers-screen';
import { ExploreScreen } from '@/features/navigation/explore-screen';
import { createDemoRecords, PASSOS } from '@/services/catalog/catalog-fixtures';
import { PriceComparisonScreen } from '@/features/price-comparison/price-comparison-screen';
import { ProductDetailScreen } from '@/features/products/product-detail-screen';
import { CouponDetailScreen } from '@/features/publications/coupon-detail-screen';
import { PromotionDetailScreen } from '@/features/publications/promotion-detail-screen';
import { EventDetailScreen } from '@/features/location/event-detail-screen';
import { GlobalSearchScreen } from '@/features/search/global-search-screen';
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
  expect(
    screen.getAllByText('Restaurante Panelinha', { includeHiddenElements: true }),
  ).toHaveLength(2);

  for (const [label, path] of [
    ['Explorar a cidade', '/explorar'],
    ['Ver todas as categorias', '/explorar'],
    ['Ver ofertas', '/ofertas-e-cupons'],
    ['Mapa da cidade', '/mapa'],
    ['Comparar preços', '/comparacao-de-preco'],
    ['Busca global', '/busca'],
  ]) {
    await fireEvent.press(screen.getByRole('button', { name: label }));
    expect(mockNavigate).toHaveBeenLastCalledWith(path);
  }
  await fireEvent.press(screen.getByRole('button', { name: 'Supermercados' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(inicio)/categorias/[slug]',
    params: { slug: 'supermercados' },
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Ver promoção' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(inicio)/promocoes/[id]',
    params: { id: 'large-pizza' },
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Ver detalhes de Dourada FG' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(inicio)/eventos/[id]',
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
      pathname: '/(publico)/(tabs)/(explorar)/categorias/[slug]',
      params: { slug: category.slug },
    });
  }
  await fireEvent.press(screen.getByRole('button', { name: 'Agenda de eventos' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(explorar)/categorias/[slug]',
    params: { slug: 'eventos' },
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Mercado Santa Clara' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(explorar)/estabelecimentos/[id]',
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
  expect(screen.getByRole('link', { name: /^Ver promoção: Pizza Grande\./ })).toBeTruthy();
  expect(screen.queryByRole('link', { name: /^Ver promoção: Arroz 5kg\./ })).toBeNull();
  await fireEvent.press(screen.getByText('Mercado Santa Clara'));
  expect(screen.getByText('Nenhum resultado com estes filtros.')).toBeTruthy();
  await fireEvent.press(screen.getByRole('tab', { name: 'Cupons' }));
  expect(screen.getByText('10% de desconto')).toBeTruthy();
  expect(screen.queryByText('5% de desconto')).toBeNull();
  await fireEvent.press(screen.getByRole('tab', { name: 'Ofertas' }));
  expect(screen.getByText('Nenhum resultado com estes filtros.')).toBeTruthy();
  await fireEvent.press(screen.getByText('Limpar filtros'));
  expect(screen.getByRole('link', { name: /^Ver promoção: Arroz 5kg\./ })).toBeTruthy();
});

it('abre somente perfis com localização pública na pilha do Mapa', async () => {
  mockSegments[1] = '(mapa)';
  await renderScreen(<LocationScreen />);
  await fireEvent.press(screen.getByRole('tab', { name: 'Lista' }));
  expect(screen.queryByText('Conserto Rápido')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: /^Mercado Santa Clara ·/ }));
  await fireEvent.press(screen.getByRole('button', { name: 'Ver perfil' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(mapa)/estabelecimentos/[id]',
    params: { id: 'atacadao' },
  });
});

it('organiza os destinos empresariais e institucionais em Mais', async () => {
  await renderScreen(<MoreScreen />);
  for (const [label, path] of [
    ['Quero anunciar', '/auth/criar-conta'],
    ['Área do anunciante', '/anunciante'],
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

it('Comércio separa a lista de produtos das promoções e abre o produto na pilha atual', async () => {
  await renderScreen(<CategoryScreen slug="supermercados" />);
  await fireEvent.press(screen.getByRole('button', { name: 'Produtos' }));
  expect(screen.getByText('Produtos anunciados')).toBeTruthy();
  expect(screen.queryByText('Promoções vigentes')).toBeNull();
  await fireEvent.press(screen.getByRole('link', { name: 'Ver produto: Arroz 5kg' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(inicio)/produtos/[kind]/[id]',
    params: { kind: 'catalogo', id: 'rice-5kg' },
  });
});

it('Alimentação dá acesso aos locais e separa os pratos anunciados', async () => {
  await renderScreen(<CategoryScreen slug="restaurantes" />);
  expect(screen.getByText('Onde comer')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Pratos' }));
  expect(screen.getByText('Hambúrguer')).toBeTruthy();
  expect(screen.queryByText('Onde comer')).toBeNull();
});

it('Serviços preserva preço fixo, a partir de e sob consulta', async () => {
  jest.mocked(useCatalogCity).mockReturnValue({
    city: PASSOS,
    selectCity: jest.fn(),
    catalog: {
      ...catalog,
      services: [
        ...catalog.services,
        {
          ...catalog.services.find(({ id }) => id === 'hair-demo')!,
          id: 'from',
          name: 'Escova',
          priceMode: 'from',
        },
        {
          ...catalog.services.find(({ id }) => id === 'hair-demo')!,
          id: 'quote',
          name: 'Coloração',
          priceMode: 'quote',
          effectivePriceInCents: undefined,
        },
      ],
    },
  });
  await renderScreen(<CategoryScreen slug="beleza" />);
  await fireEvent.press(screen.getByRole('button', { name: 'Serviços' }));
  expect(screen.getByText('A partir de')).toBeTruthy();
  expect(screen.getByText('Sob consulta')).toBeTruthy();
  expect(screen.getByText('Corte')).toBeTruthy();
  expect(screen.queryByText('Conserto')).toBeNull();
});

it('Eventos abre o detalhe da agenda na pilha de Explorar', async () => {
  mockSegments[1] = '(explorar)';
  await renderScreen(<CategoryScreen slug="eventos" />);
  expect(screen.getByText('Próximos eventos')).toBeTruthy();
  expect(screen.queryByText('Evento encerrado')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Ver detalhes de Dourada FG' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(explorar)/eventos/[id]',
    params: { id: 'dourada-fg' },
  });
});

it('distingue categoria habilitada vazia de rota inválida', async () => {
  jest.mocked(useCatalogCity).mockReturnValue({
    city: PASSOS,
    selectCity: jest.fn(),
    catalog: {
      ...catalog,
      classifications: [],
      listings: [],
      services: [],
      promotionalOffers: [],
    },
  });
  const view = await renderScreen(<CategoryScreen slug="lojas" />);
  expect(screen.getByText('Ainda não há conteúdo público nesta categoria.')).toBeTruthy();
  await view.rerender(<CategoryScreen slug="inexistente" />);
  expect(screen.getByText('Categoria indisponível nesta cidade.')).toBeTruthy();
});

it('busca dentro do segmento, mantém controles em resultado vazio e limpa o termo', async () => {
  await renderScreen(<CategoryScreen slug="restaurantes" />);
  await fireEvent.press(screen.getByRole('button', { name: 'Pratos' }));
  const field = screen.getByRole('searchbox', { name: 'Buscar nesta categoria' });
  await fireEvent.changeText(field, '  HAMBURGUER ');
  expect(screen.getByText('Hambúrguer')).toBeTruthy();
  expect(screen.queryByText('Pizza Grande')).toBeNull();
  await fireEvent.changeText(field, 'inexistente');
  expect(screen.getByText('Nenhum resultado para esta busca na categoria.')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Limpar busca' }));
  expect(screen.getByText('Pizza Grande')).toBeTruthy();
});

it('mantém a faixa no segmento de produtos e limpa estado ao trocar de categoria', async () => {
  function Harness() {
    const [slug, setSlug] = useState('supermercados');
    return (
      <>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir Restaurantes"
          onPress={() => setSlug('restaurantes')}
        />
        <CategoryScreen slug={slug} />
      </>
    );
  }
  await renderScreen(<Harness />);
  await fireEvent.press(screen.getByRole('button', { name: 'Produtos' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Filtros' }));
  await fireEvent.changeText(screen.getByLabelText('Preço máximo'), '1');
  expect(screen.getByText('Nenhum resultado com os filtros selecionados.')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Lojas' }));
  expect(screen.getByText('Estabelecimentos')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Produtos' }));
  expect(screen.getByText('Nenhum resultado com os filtros selecionados.')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Abrir Restaurantes' }));
  expect(screen.queryByText('Faixa até R$ 1 ×')).toBeNull();
  expect(screen.getByText('Onde comer')).toBeTruthy();
});

it('busca por tipo, distingue ausência de resultados e abre o destino com a cidade ativa', async () => {
  await renderScreen(<GlobalSearchScreen />);
  expect(screen.getByText(/Busque produtos/)).toBeTruthy();
  const input = screen.getByRole('searchbox', { name: 'Buscar no CITYONN' });
  await fireEvent.changeText(input, '  PIZZA  ');
  expect(screen.getByText('Produtos (1)')).toBeTruthy();
  expect(screen.getByText('Ofertas (1)')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Serviços' }));
  expect(screen.getByText('Nenhum resultado com os filtros selecionados.')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Limpar filtros' }));
  await fireEvent.press(
    screen.getByRole('link', { name: 'Ver produto: Pizza Grande · Restaurante Panelinha' }),
  );
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/resultado-da-busca',
    params: { kind: 'anuncio', id: 'pizza', cityId: PASSOS.id },
  });
  await fireEvent.changeText(input, 'inexistente');
  expect(screen.getByText(/Nenhuma correspondência/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Limpar busca' }));
  expect(screen.getByText(/Busque produtos/)).toBeTruthy();
});

it('reinicia a pesquisa quando o contexto de cidade muda', async () => {
  const other = { ...PASSOS, id: 'outra', name: 'Outra cidade' };
  const empty = projectCity({ ...records, cities: [...records.cities, other] }, other.id, now)!;
  function Harness() {
    const [changed, setChanged] = useState(false);
    if (changed)
      jest
        .mocked(useCatalogCity)
        .mockReturnValue({ city: other, catalog: empty, selectCity: jest.fn() });
    return (
      <>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mudar cidade de teste"
          onPress={() => setChanged(true)}
        />
        <GlobalSearchScreen />
      </>
    );
  }
  await renderScreen(<Harness />);
  await fireEvent.changeText(screen.getByRole('searchbox', { name: 'Buscar no CITYONN' }), 'pizza');
  expect(screen.getByText('Produtos (1)')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Mudar cidade de teste' }));
  expect(screen.getByText('Ainda não há conteúdo público nesta cidade.')).toBeTruthy();
  expect(screen.queryByText('Produtos (1)')).toBeNull();
});

it('mostra comparação empatada apenas para os estabelecimentos elegíveis', async () => {
  await renderScreen(<ProductDetailScreen destination={{ kind: 'catalogo', id: 'rice-5kg' }} />);
  expect(screen.getAllByText('Menor preço empatado')).toHaveLength(2);
  expect(screen.getByText('Anúncios com preço desatualizado')).toBeTruthy();
  expect(screen.getByText('2 estabelecimentos com preço atualizado')).toBeTruthy();
});

it('a rota legada seleciona o produto sem renderizar um ranking próprio', async () => {
  await renderScreen(<PriceComparisonScreen />);
  expect(screen.queryByText('Menor preço empatado')).toBeNull();
  expect(screen.queryByText('Smart TV 55 polegadas')).toBeNull();
  await fireEvent.press(screen.getByRole('link', { name: 'Ver produto: Arroz 5kg' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(inicio)/produtos/[kind]/[id]',
    params: { kind: 'catalogo', id: 'rice-5kg' },
  });
});

it('exibe o estado público de indisponibilidade em link de anúncio moderado', async () => {
  await renderScreen(<ProductDetailScreen destination={{ kind: 'anuncio', id: 'rice-hidden' }} />);
  expect(screen.getByText('Produto indisponível')).toBeTruthy();
});

it('o perfil oferece apenas segmentos com conteúdo e separa anúncio e catálogo', async () => {
  await renderScreen(<EstablishmentDetailScreen id="atacadao" />);
  expect(screen.queryByRole('button', { name: 'Serviços' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Cupons' })).toBeNull();
  expect(screen.getByText('Site · Demonstração')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Produtos' }));
  await fireEvent.press(
    screen.getByRole('link', { name: 'Ver produto: Arroz 5kg · Mercado Santa Clara' }),
  );
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(inicio)/produtos/[kind]/[id]',
    params: { kind: 'anuncio', id: 'rice-atacadao' },
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Ver produto no catálogo: Arroz 5kg' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(inicio)/produtos/[kind]/[id]',
    params: { kind: 'catalogo', id: 'rice-5kg' },
  });
});

it('busca por serviço abre o anúncio, e a categoria preserva sua pilha', async () => {
  const view = await renderScreen(<GlobalSearchScreen />);
  await fireEvent.changeText(
    screen.getByRole('searchbox', { name: 'Buscar no CITYONN' }),
    'conserto',
  );
  await fireEvent.press(screen.getByRole('link', { name: 'Ver serviço: Conserto' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/resultado-da-busca',
    params: { kind: 'servico', id: 'repair-demo', cityId: PASSOS.id },
  });
  await view.rerender(<CategoryScreen slug="servicos" />);
  await fireEvent.press(screen.getByRole('button', { name: 'Serviços' }));
  await fireEvent.press(screen.getByRole('link', { name: 'Ver serviço: Conserto' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(inicio)/servicos/[id]',
    params: { id: 'repair-demo' },
  });
});

it('detalhe de serviço distingue preço inicial e abre o perfil do prestador', async () => {
  await renderScreen(<ServiceDetailScreen id="repair-demo" />);
  expect(screen.getByText('A partir de')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Ver perfil do prestador' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(inicio)/estabelecimentos/[id]',
    params: { id: 'service-rapido' },
  });
});

it('abre a promoção encontrada e preserva o destino do anúncio original', async () => {
  const view = await renderScreen(<GlobalSearchScreen />);
  await fireEvent.changeText(screen.getByRole('searchbox', { name: 'Buscar no CITYONN' }), 'pizza');
  await fireEvent.press(screen.getByRole('link', { name: /^Ver promoção: Pizza Grande\./ }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/resultado-da-busca',
    params: { kind: 'promocao', id: 'large-pizza', cityId: PASSOS.id },
  });
  await view.rerender(<PromotionDetailScreen id="large-pizza" fromSearch />);
  await fireEvent.press(screen.getByRole('button', { name: 'Ver anúncio do produto' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/resultado-da-busca',
    params: { kind: 'anuncio', id: 'pizza', cityId: PASSOS.id },
  });
});

it('exibe código apenas no cupom que o possui e o retira ao expirar', async () => {
  const view = await renderScreen(<CouponDetailScreen id="coupon-demo" />);
  expect(screen.queryByText('Código do cupom')).toBeNull();
  jest.mocked(useCatalogCity).mockReturnValue({
    city: PASSOS,
    selectCity: jest.fn(),
    catalog: {
      ...catalog,
      coupons: catalog.coupons.map((item) => ({ ...item, code: 'CUPOM-TESTE' })),
    },
  });
  await view.rerender(<CouponDetailScreen id="coupon-demo" />);
  expect(screen.getByText('CUPOM-TESTE')).toBeTruthy();
  jest
    .mocked(useCatalogCity)
    .mockReturnValue({ city: PASSOS, selectCity: jest.fn(), catalog: { ...catalog, coupons: [] } });
  await view.rerender(<CouponDetailScreen id="coupon-demo" />);
  expect(screen.getByText('Cupom indisponível')).toBeTruthy();
  expect(screen.queryByText('CUPOM-TESTE')).toBeNull();
});

it('não infere gratuidade nem endereço do evento e oferece acesso ao organizador', async () => {
  await renderScreen(<EventDetailScreen id="dourada-fg" />);
  expect(screen.getByText('Informações de entrada não divulgadas')).toBeTruthy();
  expect(screen.queryByText('Endereço do evento')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Ver organizador' }));
  expect(mockNavigate).toHaveBeenLastCalledWith({
    pathname: '/(publico)/(tabs)/(inicio)/estabelecimentos/[id]',
    params: { id: 'events-luz' },
  });
});
