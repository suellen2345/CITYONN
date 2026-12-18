import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { PASSOS } from '@/services/catalog/catalog-fixtures';
import { cityViewport } from '@/utils/geography';

import type { MapConfiguration, MapSurfaceProps } from './map-contract';
import { MapPanel } from './map-panel';

let mockConfiguration: MapConfiguration = 'configured';
let mockSurfaceStatus: 'ready' | 'unavailable' = 'ready';
const mockMoveTo = jest.fn();

jest.mock('./map-surface', () => {
  const { useEffect, useImperativeHandle } = jest.requireActual<typeof import('react')>('react');
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    get mapConfiguration() {
      return mockConfiguration;
    },
    MapSurface({ initialRegion, onStatus, controls }: MapSurfaceProps) {
      useImperativeHandle(controls, () => ({ moveTo: mockMoveTo }));
      useEffect(() => {
        onStatus(mockSurfaceStatus);
      }, [onStatus]);
      return <Text>{'Centro: ' + initialRegion.center.latitude}</Text>;
    },
  };
});

const cityRegion = { ...PASSOS.geography.viewport, center: PASSOS.geography.center };
const inside = { latitude: -20.71, longitude: -46.6 };
const position = { coordinates: inside, timestamp: Date.UTC(2026, 0, 10), accuracy: 30 };

function show(opts: Partial<Parameters<typeof MapPanel>[0]> = {}) {
  return (
    <>
      <MapPanel
        focused
        locating={false}
        cityRegion={cityRegion}
        initialRegion={cityRegion}
        {...opts}
      />
      <Text>Estabelecimentos com endereço público</Text>
    </>
  );
}

beforeEach(() => {
  mockConfiguration = 'configured';
  mockSurfaceStatus = 'ready';
  mockMoveTo.mockClear();
});

it.each([
  ['sem configuração', 'missing', 'ready'],
  ['indisponível', 'configured', 'unavailable'],
] as const)('mantém a lista quando o mapa está %s', async (message, config, status) => {
  mockConfiguration = config;
  mockSurfaceStatus = status;
  await render(show());
  expect(screen.getByText(new RegExp('Mapa ' + message))).toBeOnTheScreen();
  expect(screen.getByText('Estabelecimentos com endereço público')).toBeOnTheScreen();
});

it('aguarda foco e captura inicial, preserva a região e aceita comandos explícitos', async () => {
  const initialRegion = cityViewport(PASSOS, inside).viewport!;
  await render(show({ focused: false }));
  expect(screen.queryByText(/^Centro:/)).not.toBeOnTheScreen();
  await screen.rerender(show({ locating: true }));
  expect(screen.getByText('Carregando mapa…')).toBeOnTheScreen();
  await screen.rerender(show({ initialRegion, position }));
  expect(await screen.findByText('Centro: -20.71')).toBeOnTheScreen();
  await screen.rerender(show({ focused: false, position }));
  expect(screen.getByText('Centro: -20.71')).toBeOnTheScreen();
  await screen.rerender(show({ hidden: true, position }));
  expect(screen.queryByText(/^Centro:/)).not.toBeOnTheScreen();
  await screen.rerender(show({ position }));
  expect(screen.getByText('Centro: -20.71')).toBeOnTheScreen();
  expect(mockMoveTo).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Voltar ao centro da cidade' }));
  expect(mockMoveTo).toHaveBeenLastCalledWith(cityRegion);
  await fireEvent.press(screen.getByRole('button', { name: 'Centralizar na minha localização' }));
  expect(mockMoveTo).toHaveBeenLastCalledWith({ ...cityRegion, center: inside });
});

it.each([undefined, { latitude: 0, longitude: 0 }])(
  'inicia no centro da cidade com posição %j',
  async (coordinates) => {
    const initialRegion = cityViewport(PASSOS, coordinates).viewport!;
    await render(show({ initialRegion }));
    expect(await screen.findByText('Centro: -20.72')).toBeOnTheScreen();
    expect(
      screen.queryByRole('button', { name: 'Centralizar na minha localização' }),
    ).not.toBeOnTheScreen();
  },
);
