import { useEffect, useImperativeHandle, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Circle, Marker, PROVIDER_GOOGLE } from 'react-native-maps';

import { tokens } from '@/theme';

import { MAP_LOAD_TIMEOUT_MS, type MapRegion, type MapSurfaceProps } from './map-contract';

function nativeRegion({ center, ...span }: MapRegion) {
  return { ...center, ...span };
}

export default function GoogleNativeMap({
  initialRegion,
  position,
  controls,
  onStatus,
  onRegionChange,
  markers,
  selectedMarkerId,
  onMarkerSelect,
}: MapSurfaceProps) {
  const map = useRef<MapView>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    timeout.current = setTimeout(() => onStatus('unavailable'), MAP_LOAD_TIMEOUT_MS);
    return () => clearTimeout(timeout.current);
  }, [onStatus]);
  useImperativeHandle(
    controls,
    () => ({
      moveTo: (region) => map.current?.animateToRegion(nativeRegion(region), 0),
    }),
    [],
  );

  return (
    <MapView
      ref={map}
      provider={PROVIDER_GOOGLE}
      initialRegion={nativeRegion(initialRegion)}
      style={StyleSheet.absoluteFill}
      accessibilityLabel="Mapa de navegação"
      showsMyLocationButton={false}
      moveOnMarkerPress={false}
      onMapLoaded={() => {
        clearTimeout(timeout.current);
        onStatus('ready');
      }}
      onRegionChangeComplete={({ latitude, longitude, latitudeDelta, longitudeDelta }) =>
        onRegionChange?.({ center: { latitude, longitude }, latitudeDelta, longitudeDelta })
      }
    >
      {markers?.map((marker) => {
        const selected = marker.id === selectedMarkerId;
        const label = selected ? marker.label + ' · Selecionado' : marker.label;
        return (
          <Marker
            key={marker.id}
            identifier={marker.id}
            coordinate={marker.coordinates}
            title={label}
            accessibilityLabel={label}
            pinColor={selected ? tokens.colors.textPrimary : tokens.colors.primary}
            zIndex={selected ? 1 : 0}
            onPress={() => onMarkerSelect?.(marker.id)}
          />
        );
      })}
      {position && (
        <>
          {position.accuracy !== undefined &&
            Number.isFinite(position.accuracy) &&
            position.accuracy > 0 && (
              <Circle
                center={position.coordinates}
                radius={position.accuracy}
                fillColor={tokens.colors.mapHalo + '40'}
                strokeColor={tokens.colors.mapLocation}
                strokeWidth={1}
              />
            )}
          <Circle
            center={position.coordinates}
            radius={8}
            fillColor={tokens.colors.mapLocation}
            strokeColor={tokens.colors.onPrimary}
            strokeWidth={2}
          />
        </>
      )}
    </MapView>
  );
}
