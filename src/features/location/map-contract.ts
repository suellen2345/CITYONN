import type { Ref } from 'react';

import type { Coordinates } from '@/types';

import type { Position } from './geolocation';

export type MapRegion = {
  center: Coordinates;
  latitudeDelta: number;
  longitudeDelta: number;
};

export type MapConfiguration = 'configured' | 'missing' | 'unsupported';

export type MapStatus = 'loading' | 'ready' | 'unavailable';

export type MapControls = { moveTo: (region: MapRegion) => void };

export type MapSurfaceProps = {
  focused: boolean;
  initialRegion: MapRegion;
  position?: Position;
  controls: Ref<MapControls>;
  onStatus: (status: MapStatus) => void;
  onRegionChange?: (region: MapRegion) => void;
};

export const MAP_LOAD_TIMEOUT_MS = 15_000;
