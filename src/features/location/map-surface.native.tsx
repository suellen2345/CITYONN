import { isRunningInExpoGo } from 'expo';
import Constants from 'expo-constants';
import { lazy, Suspense } from 'react';
import { Platform } from 'react-native';

import type { MapConfiguration, MapSurfaceProps } from './map-contract';

const GoogleNativeMap = lazy(() => import('./google-native-map'));

const flags: unknown = Constants.expoConfig?.extra?.googleMaps;
const expoGo = isRunningInExpoGo();
export const mapConfiguration: MapConfiguration = expoGo
  ? Platform.OS === 'android'
    ? 'configured'
    : 'unsupported'
  : flags &&
      typeof flags === 'object' &&
      Object.entries(flags).some(([os, configured]) => os === Platform.OS && configured === true)
    ? 'configured'
    : 'missing';

export function MapSurface(props: MapSurfaceProps) {
  return (
    <Suspense fallback={null}>
      <GoogleNativeMap {...props} />
    </Suspense>
  );
}
