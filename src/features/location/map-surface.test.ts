import { mapConfiguration as nativeConfiguration } from './map-surface.native';
import { mapConfiguration as webConfiguration } from './map-surface.web';

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { extra: { googleMaps: { ios: true } } }, executionEnvironment: 'bare' },
  ExecutionEnvironment: { StoreClient: 'storeClient' },
}));
jest.mock('react-native-maps', () => ({}));
jest.mock('@/config/env', () => ({ webMaps: {} }));

it('resolve a configuração do adaptador iOS sem depender da chave Web', () => {
  expect(nativeConfiguration).toBe('configured');
  expect(webConfiguration).toBe('missing');
});
