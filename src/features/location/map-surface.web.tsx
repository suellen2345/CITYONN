import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from 'react';

import { webMaps } from '@/config/env';
import { tokens } from '@/theme';

import { createMapsLoader, type GoogleMaps } from './google-maps-loader';
import {
  MAP_LOAD_TIMEOUT_MS,
  type MapConfiguration,
  type MapRegion,
  type MapSurfaceProps,
} from './map-contract';

export const mapConfiguration: MapConfiguration = webMaps.key ? 'configured' : 'missing';

let loader: ReturnType<typeof createMapsLoader> | undefined;

function mapBounds({ center, latitudeDelta, longitudeDelta }: MapRegion) {
  const wrap = (longitude: number) => ((longitude + 540) % 360) - 180;
  return {
    north: Math.min(90, center.latitude + latitudeDelta / 2),
    south: Math.max(-90, center.latitude - latitudeDelta / 2),
    east: longitudeDelta >= 360 ? 180 : wrap(center.longitude + longitudeDelta / 2),
    west: longitudeDelta >= 360 ? -180 : wrap(center.longitude - longitudeDelta / 2),
  };
}

export function MapSurface(props: MapSurfaceProps) {
  const [api, setApi] = useState<GoogleMaps>();
  const reportStatus = useEffectEvent(props.onStatus);

  useEffect(() => {
    if (!props.focused || api || !webMaps.key) return;
    loader ??= createMapsLoader(window, MAP_LOAD_TIMEOUT_MS);
    let active = true;
    void loader.load(webMaps.key).then(
      (loaded) => {
        if (active) setApi(loaded);
      },
      () => {
        if (active) reportStatus('unavailable');
      },
    );
    return () => {
      active = false;
    };
  }, [props.focused, api]);

  return api ? <WebMap {...props} api={api} /> : null;
}

function WebMap({
  api,
  initialRegion,
  position,
  controls,
  onStatus,
  onRegionChange,
}: MapSurfaceProps & { api: GoogleMaps }) {
  const host = useRef<HTMLDivElement>(null);
  const [initial] = useState(initialRegion);
  const mapRef = useRef<InstanceType<GoogleMaps['Map']>>(null);
  const reportStatus = useEffectEvent(onStatus);
  const reportRegion = useEffectEvent((region: MapRegion) => onRegionChange?.(region));

  useImperativeHandle(
    controls,
    () => ({
      moveTo: (region) => mapRef.current?.fitBounds(mapBounds(region), 0),
    }),
    [],
  );

  useEffect(() => {
    const element = host.current;
    if (!element || !loader) return;
    const unsubscribe = loader.onAuthFailure(() => reportStatus('unavailable'));
    const map = new api.Map(element, {
      center: { lat: initial.center.latitude, lng: initial.center.longitude },
      zoom: 13,
      mapId: webMaps.mapId,
      gestureHandling: 'cooperative',
      streetViewControl: false,
      mapTypeControl: false,
      clickableIcons: false,
    });
    const timeout = setTimeout(() => reportStatus('unavailable'), MAP_LOAD_TIMEOUT_MS);
    const tiles = map.addListener('tilesloaded', () => {
      tiles.remove();
      clearTimeout(timeout);
      reportStatus('ready');
    });
    const idle = map.addListener('idle', () => {
      const center = map.getCenter()?.toJSON();
      const bounds = map.getBounds()?.toJSON();
      if (!center || !bounds) return;
      reportRegion({
        center: { latitude: center.lat, longitude: center.lng },
        latitudeDelta: bounds.north - bounds.south,
        longitudeDelta:
          bounds.east >= bounds.west ? bounds.east - bounds.west : 360 + bounds.east - bounds.west,
      });
    });
    map.fitBounds(mapBounds(initial), 0);
    mapRef.current = map;
    return () => {
      mapRef.current = null;
      unsubscribe();
      clearTimeout(timeout);
      tiles.remove();
      idle.remove();
      element.replaceChildren();
    };
  }, [api, initial]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !position) return;
    const center = { lat: position.coordinates.latitude, lng: position.coordinates.longitude };
    const base = { map, center, fillColor: tokens.colors.mapLocation };
    const dot = new api.Circle({
      ...base,
      radius: 24,
      fillOpacity: 1,
      strokeColor: tokens.colors.onPrimary,
      strokeWeight: 2,
    });
    const accuracy = position.accuracy;
    const area =
      accuracy !== undefined && Number.isFinite(accuracy) && accuracy > 0
        ? new api.Circle({
            ...base,
            radius: accuracy,
            fillOpacity: 0.18,
            strokeColor: tokens.colors.mapLocation,
            strokeWeight: 1,
          })
        : undefined;
    return () => {
      dot.setMap(null);
      area?.setMap(null);
    };
  }, [api, initial, position]);

  return (
    <div ref={host} aria-label="Mapa de navegação" style={{ position: 'absolute', inset: 0 }} />
  );
}
