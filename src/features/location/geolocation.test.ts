import {
  createGeolocation,
  type LocationAdapter,
  type LocationState,
  type PositionResult,
} from './geolocation';

const position: PositionResult = {
  status: 'available',
  position: {
    coordinates: { latitude: -20.72, longitude: -46.61 },
    accuracy: 35,
    timestamp: Date.parse('2026-01-10T12:00:00Z'),
  },
};

function setup(overrides: Partial<LocationAdapter> = {}) {
  const states: LocationState[] = [];
  const requestPermission = jest.fn(async () => 'granted' as const);
  const locate = jest.fn(async () => position);
  const service = createGeolocation(
    {
      permission: async () => 'unrequested',
      requestPermission,
      servicesEnabled: async () => true,
      locate,
      ...overrides,
    },
    (state) => states.push(state),
  );
  return { service, states, requestPermission, locate };
}

it('só solicita permissão mediante ação e publica a posição capturada', async () => {
  const { service, states, requestPermission } = setup();
  await service.refresh();
  expect(requestPermission).not.toHaveBeenCalled();
  expect(states.at(-1)).toEqual({ status: 'unrequested' });
  await service.refresh(true);
  expect(requestPermission).toHaveBeenCalledTimes(1);
  expect(states.slice(-3)).toEqual([{ status: 'granted' }, { status: 'locating' }, position]);
});

it.each(['denied', 'blocked'] as const)('preserva a recusa %s na abertura', async (status) => {
  const { service, states, requestPermission, locate } = setup({ permission: async () => status });
  await service.refresh();
  expect(states.at(-1)).toEqual({ status });
  expect(requestPermission).not.toHaveBeenCalled();
  expect(locate).not.toHaveBeenCalled();
});

it('trata recusa após a ação afirmativa', async () => {
  const { service, states, locate } = setup({ requestPermission: async () => 'denied' });
  await service.refresh(true);
  expect(states.at(-1)).toEqual({ status: 'denied' });
  expect(locate).not.toHaveBeenCalled();
});

it('trata falha de captura', async () => {
  const { service, states } = setup({
    permission: async () => 'granted',
    locate: async () => {
      throw new Error('Falha simulada');
    },
  });
  await service.refresh();
  expect(states.at(-1)).toEqual({ status: 'error' });
});

it('ignora captura antiga concluída depois de uma atualização', async () => {
  let complete: (result: PositionResult) => void = () => {};
  let started: () => void = () => {};
  const capturing = new Promise<void>((resolve) => {
    started = resolve;
  });
  const delayed = new Promise<PositionResult>((resolve) => {
    complete = resolve;
  });
  const locate = jest
    .fn<Promise<PositionResult>, []>()
    .mockImplementationOnce(() => {
      started();
      return delayed;
    })
    .mockResolvedValue({ status: 'unavailable' });
  const { service, states } = setup({ permission: async () => 'granted', locate });
  const old = service.refresh();
  await capturing;
  await service.refresh();
  complete(position);
  await old;
  expect(states.at(-1)).toEqual({ status: 'unavailable' });
});
