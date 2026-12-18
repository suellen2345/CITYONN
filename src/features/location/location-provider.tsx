import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CatalogAction } from '@/components/catalog-action';
import { tokens } from '@/theme';

import { createGeolocation, type LocationState } from './geolocation';
import { locationAdapter } from './location-adapter';

const LocationContext = createContext({
  state: { status: 'initial' } as LocationState,
  refresh: () => {},
});

export function useConsumerLocation() {
  return useContext(LocationContext);
}

export function ConsumerLocationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LocationState>({ status: 'initial' });
  const [dismissed, setDismissed] = useState(false);
  const [controller] = useState(() => createGeolocation(locationAdapter, setState));
  useEffect(() => {
    void controller.refresh();
    return controller.cancel;
  }, [controller]);

  const blocked = state.status === 'blocked';
  const explain = !dismissed && (state.status === 'unrequested' || blocked);
  const instructions =
    Platform.OS === 'web'
      ? 'Para usar sua localização, revise a permissão deste site nas configurações do navegador.'
      : 'Para usar sua localização, revise a permissão do CITYONN nos ajustes do dispositivo.';

  return (
    <LocationContext.Provider
      value={{
        state,
        refresh: () => {
          void controller.refresh(true);
        },
      }}
    >
      {explain && (
        <SafeAreaView
          edges={['top', 'left', 'right']}
          style={{ backgroundColor: tokens.colors.surface }}
        >
          <View style={{ padding: tokens.spacing.md, gap: tokens.spacing.sm }}>
            <Text style={{ ...tokens.typography.body, color: tokens.colors.textPrimary }}>
              {blocked
                ? instructions
                : 'Use sua localização para encontrar anunciantes próximos na cidade selecionada.'}
            </Text>
            {!blocked && (
              <CatalogAction
                label="Permitir localização"
                onPress={() => {
                  void controller.refresh(true);
                }}
              />
            )}
            <CatalogAction
              tone="text"
              label={blocked ? 'Entendi' : 'Agora não'}
              onPress={() => setDismissed(true)}
            />
          </View>
        </SafeAreaView>
      )}
      {children}
    </LocationContext.Provider>
  );
}
