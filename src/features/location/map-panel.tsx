import { Component, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { tokens } from '@/theme';

import type { Position } from './geolocation';
import type { MapControls, MapRegion, MapStatus } from './map-contract';
import { mapConfiguration, MapSurface } from './map-surface';

type MapPanelProps = {
  focused: boolean;
  locating: boolean;
  cityRegion: MapRegion;
  initialRegion: MapRegion;
  position?: Position;
};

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
  return <CatalogEmpty message="Mapa indisponível. Explore os estabelecimentos na lista abaixo." />;
}

export function MapPanel(props: MapPanelProps) {
  if (mapConfiguration === 'missing') {
    return (
      <CatalogEmpty message="Mapa sem configuração. Explore os estabelecimentos na lista abaixo." />
    );
  }
  if (mapConfiguration !== 'configured') return <MapUnavailable />;

  return (
    <MapErrorBoundary>
      <ConfiguredMap {...props} />
    </MapErrorBoundary>
  );
}

function ConfiguredMap({ focused, locating, cityRegion, initialRegion, position }: MapPanelProps) {
  const [initial, setInitial] = useState<MapRegion>();
  const [status, setStatus] = useState<MapStatus>('loading');
  const controls = useRef<MapControls>(null);

  if (!initial && focused && !locating) setInitial(initialRegion);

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
          />
        </View>
      )}
      {status === 'ready' && (
        <>
          {position && (
            <CatalogAction
              tone="secondary"
              label="Centralizar na minha localização"
              onPress={() =>
                controls.current?.moveTo({ ...cityRegion, center: position.coordinates })
              }
            />
          )}
          <CatalogAction
            tone="secondary"
            label="Voltar ao centro da cidade"
            onPress={() => controls.current?.moveTo(cityRegion)}
          />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  surface: {
    height: tokens.sizes.mapHeight,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.field,
    overflow: 'hidden',
  },
});
