import { mapConfiguration as nativeConfiguration } from './map-surface.native';
import { mapConfiguration as webConfiguration } from './map-surface.web';

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { extra: { googleMaps: { ios: true } } } },
}));
jest.mock('expo', () => ({ isRunningInExpoGo: () => false }));
jest.mock('react-native-maps', () => ({}));
jest.mock('@/config/env', () => ({ webMaps: {} }));

it('resolve a configuração do adaptador iOS sem depender da chave Web', () => {
  expect(nativeConfiguration).toBe('configured');
  expect(webConfiguration).toBe('missing');
});

it('habilita a cartografia incluída no Expo Go para Android sem chave do projeto', () => {
  jest.resetModules();
  jest.doMock('react-native', () => ({ Platform: { OS: 'android' } }));
  jest.doMock('expo', () => ({ isRunningInExpoGo: () => true }));
  jest.doMock('expo-constants', () => ({
    __esModule: true,
    default: {},
  }));

  jest.isolateModules(() => {
    const { mapConfiguration } =
      jest.requireActual<typeof import('./map-surface.native')>('./map-surface.native');
    expect(mapConfiguration).toBe('configured');
  });
});
