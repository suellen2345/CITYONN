import type { AdvancedMarker, GoogleMap } from './google-maps-loader';
import type { CommercialMarker } from './map-contract';
import { createWebMarkers } from './web-markers';
import { tokens } from '@/theme';

it('reusa os marcadores por unidade, indica seleção e remove os listeners ao excluir ou desmontar', () => {
  const element = () => ({
    style: { width: '', height: '', backgroundColor: '', outline: '' },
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
  const target: ReturnType<typeof element> = a.append.mock.calls[0][0];
  const symbol: ReturnType<typeof element> = target.append.mock.calls[0][0];
  expect(target.style).toMatchObject({ width: '48px', height: '48px' });
  const listener = a.addEventListener.mock.calls[0][1];
  listener();
  expect(select).toHaveBeenCalledWith('centro');
  manager.update([first], first.id);
  expect(AdvancedMarkerElement).toHaveBeenCalledTimes(2);
  expect(a.title).toContain('Selecionado');
  expect(symbol.textContent).toBe('✓');
  expect(symbol.style.backgroundColor).toBe(tokens.colors.primary);
  expect(b.map).toBeNull();
  expect(b.removeEventListener).toHaveBeenCalled();
  manager.update([first]);
  expect(a.title).toBe(first.label);
  expect(symbol.textContent).toBe('•');
  expect(symbol.style.outline).toBe('');
  manager.dispose();
  expect(a.map).toBeNull();
  expect(a.removeEventListener).toHaveBeenCalledWith('gmp-click', listener);
});
