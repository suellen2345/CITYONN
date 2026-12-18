import type { AdvancedMarker, GoogleMap } from './google-maps-loader';
import type { CommercialMarker } from './map-contract';
import { createWebMarkers } from './web-markers';

it('reusa os marcadores por unidade, indica seleção e remove os listeners ao excluir ou desmontar', () => {
  const element = () => ({
    style: {},
    title: '',
    textContent: '',
    setAttribute: jest.fn(),
    append: jest.fn(),
    replaceChildren: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  });
  const map = {} as GoogleMap;
  const AdvancedMarkerElement = jest.fn((options) => Object.assign(element(), options));
  const document = { createElement: element } as unknown as Document;
  const select = jest.fn();
  const manager = createWebMarkers(
    map,
    {
      AdvancedMarkerElement: AdvancedMarkerElement as unknown as new (
        options: object,
      ) => AdvancedMarker,
    },
    select,
    document,
  );
  const first: CommercialMarker = {
    id: 'centro',
    businessId: 'loja',
    coordinates: { latitude: 1, longitude: 2 },
    label: 'Loja – Centro',
  };
  const second = { ...first, id: 'norte', label: 'Loja – Norte' };
  manager.update([first, second]);
  const [a, b] = AdvancedMarkerElement.mock.results.map(({ value }) => value);
  const listener = a.addEventListener.mock.calls[0][1];
  listener();
  expect(select).toHaveBeenCalledWith('centro');
  manager.update([first], first.id);
  expect(AdvancedMarkerElement).toHaveBeenCalledTimes(2);
  expect(a.title).toContain('Selecionado');
  expect(b.map).toBeNull();
  expect(b.removeEventListener).toHaveBeenCalled();
  manager.dispose();
  expect(a.map).toBeNull();
  expect(a.removeEventListener).toHaveBeenCalledWith('gmp-click', listener);
});
