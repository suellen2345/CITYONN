import { Component, useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { tokens } from '@/theme';

import type { Position } from './geolocation';
import type { MapControls, MapRegion, MapStatus, MapSurfaceProps } from './map-contract';
import { markerInRegion } from './commercial-locations';
import { mapConfiguration, MapSurface } from './map-surface';

type MapPanelProps = {
  focused: boolean;
  locating: boolean;
  cityRegion: MapRegion;
  initialRegion: MapRegion;
  position?: Position;
  hidden?: boolean;
} & Pick<MapSurfaceProps, 'markers' | 'selectedMarkerId' | 'onMarkerSelect'>;

class MapErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <MapUnavailable /> : this.props.children;
  }
}

function MapUnavailable() {
  return (
    <CatalogEmpty message="Mapa indisponível. Selecione Lista para ver os estabelecimentos." />
  );
}

export function MapPanel(props: MapPanelProps) {
  const [height, setHeight] = useState<number>();
  return (
    <View
      aria-hidden={props.hidden}
      importantForAccessibility={props.hidden ? 'no-hide-descendants' : 'auto'}
      pointerEvents={props.hidden ? 'none' : 'auto'}
      onLayout={
        props.hidden ? undefined : ({ nativeEvent }) => setHeight(nativeEvent.layout.height)
      }
      style={props.hidden ? [styles.panel, styles.hidden, webHidden, { height }] : styles.panel}
    >
      {mapConfiguration === 'missing' ? (
        <CatalogEmpty message="Mapa sem configuração. Selecione Lista para ver os estabelecimentos." />
      ) : mapConfiguration !== 'configured' ? (
        <MapUnavailable />
      ) : (
        <MapErrorBoundary>
          <ConfiguredMap {...props} />
        </MapErrorBoundary>
      )}
    </View>
  );
}

function ConfiguredMap({
  focused,
  locating,
  cityRegion,
  initialRegion,
  position,
  hidden,
  markers,
  selectedMarkerId,
  onMarkerSelect,
}: MapPanelProps) {
  const [initial, setInitial] = useState<MapRegion>();
  const [status, setStatus] = useState<MapStatus>('loading');
  const controls = useRef<MapControls>(null);
  const [region, setRegion] = useState<MapRegion>();
  const [markersUnavailable, setMarkersUnavailable] = useState(false);

  if (!initial && focused && !hidden && !locating) setInitial(initialRegion);

  if (status === 'unavailable') return <MapUnavailable />;

  return (
    <>
      {status === 'loading' && <CatalogEmpty message="Carregando mapa…" />}
      {initial && (
        <View style={styles.surface}>
          <MapSurface
            focused={focused}
            initialRegion={initial}
            position={position}
            controls={controls}
            onStatus={setStatus}
            onRegionChange={setRegion}
            markers={markers}
            selectedMarkerId={selectedMarkerId}
            onMarkerSelect={onMarkerSelect}
            onMarkersUnavailable={() => setMarkersUnavailable(true)}
          />
        </View>
      )}
      {status === 'ready' && (
        <View style={styles.actions}>
          {position && (
            <CatalogAction
              tone="secondary"
              label="Minha posição"
              accessibilityLabel="Centralizar na minha localização"
              style={styles.action}
              onPress={() =>
                controls.current?.moveTo({ ...cityRegion, center: position.coordinates })
              }
            />
          )}
          <CatalogAction
            tone="secondary"
            label="Centro da cidade"
            accessibilityLabel="Voltar ao centro da cidade"
            style={styles.action}
            onPress={() => controls.current?.moveTo(cityRegion)}
          />
        </View>
      )}
      {status === 'ready' && markersUnavailable && !!markers?.length && (
        <CatalogEmpty message="Marcadores indisponíveis. Consulte os estabelecimentos na Lista." />
      )}
      {status === 'ready' &&
        !markersUnavailable &&
        region &&
        !!markers?.length &&
        !markers.some((marker) => markerInRegion(marker, region)) && (
          <CatalogEmpty message="Nenhum marcador nesta região. A Lista mostra os resultados da cidade." />
        )}
    </>
  );
}

const styles = StyleSheet.create({
  panel: { flexGrow: 1, gap: tokens.spacing.xs },
  hidden: { position: 'absolute', top: 0, left: 0, right: 0, opacity: 0, zIndex: -1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs },
  action: { flexGrow: 1, flexBasis: '42%' },
  surface: {
    flexGrow: 1,
    minHeight: 300,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.field,
    overflow: 'hidden',
  },
});

const webHidden = Platform.select({ web: { visibility: 'hidden' } as const });
