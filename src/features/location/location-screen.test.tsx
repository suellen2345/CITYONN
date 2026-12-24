import { fireEvent, render, screen } from '@testing-library/react-native';

import { CatalogAction } from '@/components/catalog-action';
import { createDemoRecords, PASSOS } from '@/services/catalog/catalog-fixtures';
import { projectCity } from '@/services/catalog/catalog-queries';

import type { LocationState } from './geolocation';
import type { MapSurfaceProps } from './map-contract';
import { LocationScreen } from './location-screen';

const mockNavigate = jest.fn();
const mockCatalog = projectCity(createDemoRecords(0), PASSOS.id, 0)!;
let mockCurrentCatalog = mockCatalog;
let mockLocationState: LocationState = { status: 'unrequested' };
const mockRefresh = jest.fn();
const MockAction = CatalogAction;

jest.mock('expo-router', () => ({
  useRouter: () => ({ navigate: mockNavigate }),
  useSegments: () => ['(tabs)', '(mapa)', 'mapa'],
}));
jest.mock('expo-router/react-navigation', () => ({ useIsFocused: () => true }));
jest.mock('@/components/catalog-screen', () => ({
  CatalogScreen: ({ children }: { children: React.ReactNode }) => children,
  CatalogEmpty: ({ message }: { message: string }) => {
    const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
    return <Text>{message}</Text>;
  },
}));
jest.mock('./catalog-city', () => ({
  useCatalogCity: () => ({ city: mockCatalog.city, catalog: mockCurrentCatalog }),
}));
jest.mock('./location-provider', () => ({
  useConsumerLocation: () => ({ state: mockLocationState, refresh: mockRefresh }),
}));
jest.mock('./map-panel', () => ({
  MapPanel: ({
    hidden,
    markers,
    selectedMarkerId,
    onMarkerSelect,
  }: Pick<MapSurfaceProps, 'markers' | 'selectedMarkerId' | 'onMarkerSelect'> & {
    hidden: boolean;
  }) =>
    hidden
      ? null
      : markers?.map(({ id, label }) => (
          <MockAction
            key={id}
            label={'Marcador: ' + label}
            accessibilityState={{ selected: id === selectedMarkerId }}
            onPress={() => onMarkerSelect?.(id)}
          />
        )),
}));

beforeEach(() => {
  mockCurrentCatalog = mockCatalog;
  mockLocationState = { status: 'unrequested' };
  mockNavigate.mockClear();
});

it('exibe os estabelecimentos mesmo quando a localização chega fora de Passos', async () => {
  mockLocationState = { status: 'locating' };
  await render(<LocationScreen />);
  expect(screen.getByRole('button', { name: /^Marcador:/ })).toBeOnTheScreen();

  mockLocationState = {
    status: 'available',
    position: { coordinates: { latitude: 0, longitude: 0 }, timestamp: 0 },
  };
  await screen.rerender(<LocationScreen />);
  expect(screen.getByRole('button', { name: /^Marcador:/ })).toBeOnTheScreen();
  expect(
    screen.getByText('As distâncias são exibidas apenas dentro da região de Passos.'),
  ).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('tab', { name: 'Lista' }));
  expect(screen.getByText('Por ordem alfabética')).toBeOnTheScreen();
});

it('compartilha busca e seleção entre modos, navega pela pilha do Mapa e limpa seleção inelegível', async () => {
  await render(<LocationScreen />);
  const search = screen.getByLabelText('Buscar estabelecimentos no mapa');
  const marker = screen.getByRole('button', { name: /^Marcador:/ });
  await fireEvent.press(marker);
  expect(screen.getByRole('button', { name: /^Marcador:/, selected: true })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Como chegar' })).not.toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('tab', { name: 'Lista' }));
  expect(screen.queryByRole('button', { name: /^Marcador:/ })).not.toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Ver perfil' }));
  expect(mockNavigate).toHaveBeenCalledWith({
    pathname: '/(publico)/(tabs)/(mapa)/estabelecimentos/[id]',
    params: { id: 'atacadao' },
  });
  await fireEvent.changeText(search, 'endereco FICTICIO');
  await fireEvent.press(screen.getByRole('tab', { name: 'Mapa' }));
  expect(screen.getByLabelText('Buscar estabelecimentos no mapa').props.value).toBe(
    'endereco FICTICIO',
  );
  expect(screen.getByRole('button', { name: /^Marcador:/, selected: true })).toBeOnTheScreen();
  await fireEvent.changeText(search, 'sem correspondência');
  expect(screen.getByText('Nenhum estabelecimento encontrado para esta busca.')).toBeOnTheScreen();
  await fireEvent.changeText(search, '');
  expect(screen.queryByRole('button', { name: 'Ver perfil' })).not.toBeOnTheScreen();
});

it('fecha o cartão e descarta a seleção quando a unidade sai do catálogo', async () => {
  await render(<LocationScreen />);
  await fireEvent.press(screen.getByRole('button', { name: /^Marcador:/ }));
  await fireEvent.press(screen.getByRole('button', { name: 'Fechar seleção' }));
  expect(screen.getByRole('button', { name: /^Marcador:/, selected: false })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Ver perfil' })).not.toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: /^Marcador:/ }));
  mockCurrentCatalog = { ...mockCatalog, mapLocations: [] };
  await screen.rerender(<LocationScreen />);
  expect(screen.queryByRole('button', { name: /^Marcador:/ })).not.toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Ver perfil' })).not.toBeOnTheScreen();

  mockCurrentCatalog = mockCatalog;
  await screen.rerender(<LocationScreen />);
  expect(screen.getByRole('button', { name: /^Marcador:/, selected: false })).toBeOnTheScreen();
});
