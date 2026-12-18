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

export type CommercialMarker = {
  id: string;
  businessId: string;
  coordinates: Coordinates;
  label: string;
};

export type MapSurfaceProps = {
  markers?: readonly CommercialMarker[];
  selectedMarkerId?: string;
  onMarkerSelect?: (id: string) => void;
  onMarkersUnavailable?: () => void;
  focused: boolean;
  initialRegion: MapRegion;
  position?: Position;
  controls: Ref<MapControls>;
  onStatus: (status: MapStatus) => void;
  onRegionChange?: (region: MapRegion) => void;
};

export const MAP_LOAD_TIMEOUT_MS = 15_000;
