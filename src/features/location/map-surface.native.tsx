import Constants, { ExecutionEnvironment } from 'expo-constants';
import { lazy, Suspense } from 'react';
import { Platform } from 'react-native';

import type { MapConfiguration, MapSurfaceProps } from './map-contract';

const GoogleNativeMap = lazy(() => import('./google-native-map'));

const flags: unknown = Constants.expoConfig?.extra?.googleMaps;
export const mapConfiguration: MapConfiguration =
  flags &&
  typeof flags === 'object' &&
  Object.entries(flags).some(([os, configured]) => os === Platform.OS && configured === true)
    ? Constants.executionEnvironment === ExecutionEnvironment.StoreClient
      ? 'unsupported'
      : 'configured'
    : 'missing';

export function MapSurface(props: MapSurfaceProps) {
  return (
    <Suspense fallback={null}>
      <GoogleNativeMap {...props} />
    </Suspense>
  );
}
