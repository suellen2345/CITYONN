import { JSDOM } from 'jsdom';

import { createMapsLoader, type GoogleMaps } from './google-maps-loader';

let dom: JSDOM | undefined;

function setup() {
  dom = new JSDOM();
  const browser: Parameters<typeof createMapsLoader>[0] = dom.window;
  const document = browser.document;
  const loader = createMapsLoader(browser, 1000);
  return { browser, document, loader };
}

const api: GoogleMaps = {
  Map: class {
    fitBounds() {}
    getCenter() {
      return undefined;
    }
    getBounds() {
      return undefined;
    }
    addListener() {
      return { remove() {} };
    }
  },
  Circle: class {
    setMap() {}
  },
};

afterEach(() => {
  dom?.window.close();
});

it('espera o callback do Google e compartilha um único carregamento', async () => {
  const { browser, document, loader } = setup();
  expect(document.scripts).toHaveLength(0);
  const first = loader.load('test-key');
  const second = loader.load('test-key');
  expect(first).toBe(second);
  expect(document.scripts).toHaveLength(1);
  expect(new URL(document.scripts[0]!.src).hostname).toBe('maps.googleapis.com');
  browser.google = { maps: api };
  browser.cityonnMapsReady?.();
  await expect(first).resolves.toBe(api);
  await expect(loader.load('test-key')).resolves.toBe(api);
  expect(document.scripts).toHaveLength(1);
});

it('remove um script que falhou e permite uma nova tentativa', async () => {
  const { browser, document, loader } = setup();
  const failed = loader.load('test-key');
  document.scripts[0]!.onerror?.('Falha simulada');
  await expect(failed).rejects.toThrow('Não foi possível carregar o mapa.');
  expect(document.scripts).toHaveLength(0);
  const retry = loader.load('test-key');
  browser.google = { maps: api };
  browser.cityonnMapsReady?.();
  await expect(retry).resolves.toBe(api);
});

it('notifica falha de autenticação após carregar a API e libera assinantes', async () => {
  const { browser, loader } = setup();
  const listener = jest.fn();
  const removed = jest.fn();
  loader.onAuthFailure(listener);
  loader.onAuthFailure(removed)();
  const loaded = loader.load('test-key');
  browser.google = { maps: api };
  browser.cityonnMapsReady?.();
  await loaded;
  browser.gm_authFailure?.();
  expect(listener).toHaveBeenCalledTimes(1);
  expect(removed).not.toHaveBeenCalled();
  await expect(loader.load('test-key')).rejects.toThrow('Falha de autenticação');
});

it('rejeita um carregamento sem resposta e libera o script', async () => {
  jest.useFakeTimers();
  try {
    const { document, loader } = setup();
    const result = expect(loader.load('test-key')).rejects.toThrow();
    jest.advanceTimersByTime(1000);
    await result;
    expect(document.scripts).toHaveLength(0);
  } finally {
    jest.useRealTimers();
  }
});
