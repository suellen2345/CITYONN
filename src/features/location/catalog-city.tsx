import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import { ActivityIndicator, Platform, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { tokens } from '@/theme';
import { catalogEnv } from '@/config/env';
import {
  catalogQueryClient,
  observeCatalogLifecycle,
} from '@/services/catalog/catalog-query-client';
import { publicRpc } from '@/services/catalog/public-api';
import { projectRemoteCity, listRemoteCities } from '@/services/catalog/remote-catalog';
import { launchCatalogData, mockCatalog } from '@/services/catalog/mock-catalog';
import type { City } from '@/types';

const CatalogCityContext = createContext<
  | (typeof launchCatalogData & {
      selectCity: (city: City) => Promise<boolean>;
    })
  | null
>(null);

export function CatalogCityProvider({ children }: { children: ReactNode }) {
  return catalogEnv.mode === 'mock' ? (
    <MockCatalogCityProvider>{children}</MockCatalogCityProvider>
  ) : (
    <QueryClientProvider client={catalogQueryClient}>
      <RemoteCatalogCityProvider>{children}</RemoteCatalogCityProvider>
    </QueryClientProvider>
  );
}

export function listCatalogCities() {
  return catalogEnv.mode === 'mock'
    ? mockCatalog.listCities()
    : catalogQueryClient.fetchQuery(cityListQuery);
}

const cityListQuery = {
  queryKey: ['public-cities'],
  queryFn: ({ signal }: { signal: AbortSignal }) => listRemoteCities(signal),
  staleTime: 5 * 60_000,
};

function RemoteCatalogCityProvider({ children }: { children: ReactNode }) {
  const [selectedId, setSelectedId] = useState(() =>
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? (new URLSearchParams(window.location.search).get('cityId') ?? undefined)
      : undefined,
  );
  useEffect(observeCatalogLifecycle, []);
  const cities = useQuery(cityListQuery);
  const city =
    cities.data?.find(({ id }) => id === selectedId) ??
    cities.data?.find(({ name, state }) => name === 'Passos' && state === 'MG') ??
    cities.data?.[0];
  const taxonomy = useQuery({
    queryKey: ['get_categories_v1'],
    queryFn: ({ signal }) => publicRpc('get_categories_v1', {}, signal),
    staleTime: 5 * 60_000,
    enabled: !!city,
  });

  const selectCity = useCallback(async (target: City) => {
    setSelectedId(target.id);
    return true;
  }, []);

  if (city && taxonomy.data) {
    return (
      <CatalogCityContext.Provider
        value={{ city, catalog: projectRemoteCity(city, taxonomy.data), selectCity }}
      >
        {children}
      </CatalogCityContext.Provider>
    );
  }

  if (cities.isError || taxonomy.isError || (cities.isSuccess && !city) || taxonomy.data === null) {
    return (
      <SafeAreaView style={styles.bootstrap}>
        <Text accessibilityRole="header" style={styles.title}>
          CITYONN
        </Text>
        <CatalogEmpty
          message={
            cities.isSuccess && !city
              ? 'Nenhuma cidade disponível.'
              : 'Não foi possível abrir a cidade.'
          }
        />
        <CatalogAction
          label="Tentar novamente"
          onPress={() => {
            if (city) void taxonomy.refetch();
            else void cities.refetch();
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.bootstrap}>
      <ActivityIndicator accessibilityLabel="Carregando catálogo" color={tokens.colors.primary} />
    </SafeAreaView>
  );
}

function MockCatalogCityProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(launchCatalogData);

  const selection = useRef(0);

  useEffect(() => {
    let active = true;
    const timer = setInterval(async () => {
      const request = selection.current;
      const catalog = await mockCatalog.getCityCatalog(data.city.id);
      if (active && catalog && request === selection.current) {
        setData((current) =>
          current.city.id === catalog.city.id && catalog.projectedAt >= current.catalog.projectedAt
            ? { city: current.city, catalog }
            : current,
        );
      }
    }, 30_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [data.city.id]);

  const selectCity = useCallback(async (city: City) => {
    const request = ++selection.current;
    const catalog = await mockCatalog.getCityCatalog(city.id);
    if (!catalog || request !== selection.current) return false;
    setData({ city, catalog });
    return true;
  }, []);

  return (
    <CatalogCityContext.Provider value={{ ...data, selectCity }}>
      {children}
    </CatalogCityContext.Provider>
  );
}

export function useCatalogCity() {
  const data = useContext(CatalogCityContext);
  if (!data) throw new Error('Catálogo fora do provedor de cidade.');
  return data;
}

const styles = StyleSheet.create({
  bootstrap: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: tokens.colors.background,
    gap: tokens.spacing.lg,
    padding: tokens.spacing.lg,
  },
  title: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
});
