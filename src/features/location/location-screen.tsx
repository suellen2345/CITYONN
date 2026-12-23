import { useQuery } from '@tanstack/react-query';
import { useRouter, useSegments } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CatalogQueryState } from '@/components/catalog-query-state';
import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { SearchField } from '@/components/search-field';
import { VisualSelector } from '@/components/visual-selector';
import { CompanyCard } from '@/features/categories/company-card';
import { publicDetailPath } from '@/features/navigation/public-tabs';
import { catalogEnv } from '@/config/env';
import { catalogQueryClient } from '@/services/catalog/catalog-query-client';
import { getRemoteMap } from '@/services/catalog/remote-catalog';
import { tokens } from '@/theme';
import { externalDirectionsUrl, openExternalDirections } from '@/utils/external-directions';
import { cityViewport, formatDistance } from '@/utils/geography';
import { normalizeSearch } from '@/utils/search-match';

import { useCatalogCity } from './catalog-city';
import {
  commercialLocations,
  commercialViewport,
  filterCommercialLocations,
} from './commercial-locations';
import { useConsumerLocation } from './location-provider';
import { MapPanel } from './map-panel';

function locationLabel(location: { address: string; demo?: boolean }, distance: number | null) {
  return [
    location.address,
    distance !== null && 'aprox. ' + formatDistance(distance),
    location.demo !== false && 'Local demonstrativo',
  ]
    .filter(Boolean)
    .join(' · ');
}

export function LocationScreen() {
  const { city } = useCatalogCity();
  return <CityMap key={city.id} />;
}

function CityMap() {
  const router = useRouter();
  const focused = useIsFocused();
  const segments = useSegments();
  const { city, catalog } = useCatalogCity();
  const { state, refresh } = useConsumerLocation();
  const { origin, outside, viewport } = cityViewport(
    city,
    state.status === 'available' ? state.position.coordinates : undefined,
  );
  const [mode, setMode] = useState('Mapa');
  const [query, setQuery] = useState('');
  const [categoryId, setCategory] = useState('');
  const [subcategoryId, setSubcategory] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelected] = useState<string>();
  const [directionsError, setDirectionsError] = useState(false);
  const list = mode === 'Lista';
  const categories = catalog.categories;
  const subcategories = catalog.subcategories.filter(
    ({ categoryId: parent }) => parent === categoryId,
  );
  const category = categories.find(({ id }) => id === categoryId);
  const subcategory = subcategories.find(({ id }) => id === subcategoryId);
  const remote = catalogEnv.mode === 'remote';
  const map = useQuery(
    {
      queryKey: ['public-map', city.id, category?.slug, subcategoryId, query.trim()],
      queryFn: ({ signal }) =>
        getRemoteMap(
          {
            p_city_id: city.id,
            p_term: query.trim() || undefined,
            p_category_slug: category?.slug,
            p_subcategory_ids: subcategoryId ? [subcategoryId] : undefined,
          },
          signal,
        ),
      enabled: remote && focused,
    },
    catalogQueryClient,
  );
  const entries = commercialLocations(map.data ? { ...catalog, ...map.data } : catalog);
  const visible = filterCommercialLocations(
    entries,
    remote ? '' : query,
    categoryId,
    subcategoryId,
    origin,
  );
  const selected = visible.find(({ marker }) => marker.id === selectedId);
  if (selectedId && !selected) {
    setSelected(undefined);
    setDirectionsError(false);
  }
  const directionsContext = { cityId: city.id, approvedBusinessId: selected?.company.id };
  const filterLabel = [category?.name, subcategory?.name].filter(Boolean).join(' · ');
  const locating = ['initial', 'checking', 'granted', 'locating'].includes(state.status);
  const emptyMessage =
    entries.length === 0
      ? 'Nenhuma localização comercial elegível nesta cidade.'
      : normalizeSearch(query)
        ? 'Nenhum estabelecimento encontrado para esta busca.'
        : 'Nenhum estabelecimento corresponde aos filtros.';

  function select(id?: string) {
    setSelected(id);
    setDirectionsError(false);
  }

  const selection = selected && (
    <View style={styles.selection}>
      <CompanyCard
        company={selected.company}
        logoId={selected.company.media?.id}
        context={selected.categories.map(({ name }) => name).join(' · ')}
        cityLabel={locationLabel(selected.location, selected.distance)}
      />
      <View style={styles.actions}>
        <CatalogAction
          label="Ver perfil"
          style={styles.action}
          onPress={() =>
            router.navigate({
              pathname: publicDetailPath(segments, 'estabelecimentos/[id]'),
              params: { id: selected.company.id },
            })
          }
        />
        {externalDirectionsUrl(selected.location, directionsContext) && (
          <CatalogAction
            tone="secondary"
            label="Como chegar"
            style={styles.action}
            onPress={() => {
              setDirectionsError(false);
              void openExternalDirections(selected.location, directionsContext).catch(() =>
                setDirectionsError(true),
              );
            }}
          />
        )}
        <CatalogAction
          tone="text"
          label="Fechar seleção"
          style={styles.action}
          onPress={() => select()}
        />
      </View>
      {directionsError && <CatalogEmpty message="Não foi possível abrir o trajeto." />}
    </View>
  );

  return (
    <CatalogScreen title="Mapa" subtitle={city.name + ' – ' + city.state} editorial fill>
      <VisualSelector
        options={['Mapa', 'Lista']}
        label="Visualização comercial"
        selection={mode}
        onSelect={setMode}
        variant="tabs"
      />
      <SearchField
        accessibilityLabel="Buscar estabelecimentos no mapa"
        placeholder="Buscar no mapa"
        value={query}
        onChangeText={setQuery}
        onClear={() => setQuery('')}
      />
      <View style={styles.actions}>
        <CatalogAction
          tone={filterLabel ? 'selected' : 'neutral'}
          label={filterLabel ? 'Filtros ativos' : 'Filtros'}
          style={styles.action}
          accessibilityState={{ expanded: filtersOpen }}
          onPress={() => setFiltersOpen(!filtersOpen)}
        />
        <CatalogAction
          tone="neutral"
          label="Atualizar localização"
          style={styles.action}
          onPress={refresh}
          disabled={locating}
        />
      </View>
      {!!filterLabel && !filtersOpen && <Text style={styles.note}>{filterLabel}</Text>}
      {filtersOpen && (
        <>
          <VisualSelector
            options={['Todas as categorias', ...categories.map(({ name }) => name)]}
            label="Categoria no mapa"
            selection={category?.name ?? 'Todas as categorias'}
            variant="chips"
            horizontal
            onSelect={(name) => {
              setCategory(categories.find((item) => item.name === name)?.id ?? '');
              setSubcategory('');
            }}
          />
          {!!subcategories.length && (
            <VisualSelector
              options={['Todas as subcategorias', ...subcategories.map(({ name }) => name)]}
              label="Subcategoria no mapa"
              variant="chips"
              horizontal
              selection={subcategory?.name ?? 'Todas as subcategorias'}
              onSelect={(name) =>
                setSubcategory(subcategories.find((item) => item.name === name)?.id ?? '')
              }
            />
          )}
        </>
      )}
      {entries.some(({ location }) => location.demo !== false) && (
        <Text style={styles.note}>Pontos comerciais demonstrativos</Text>
      )}
      {outside && (
        <Text style={styles.note}>
          As distâncias são exibidas apenas dentro da região de {city.name}.
        </Text>
      )}
      {(state.status === 'denied' || state.status === 'blocked') && (
        <Text style={styles.note}>Localização negada. Revise a permissão nos ajustes.</Text>
      )}
      {['disabled', 'error', 'unavailable'].includes(state.status) && (
        <Text style={styles.note}>Não foi possível obter sua localização.</Text>
      )}
      {city.geography && viewport ? (
        <MapPanel
          focused={focused}
          hidden={list}
          initialRegion={commercialViewport(viewport, entries)}
          cityRegion={{ ...city.geography.viewport, center: city.geography.center }}
          position={origin && state.status === 'available' ? state.position : undefined}
          markers={visible.map(({ marker }) => marker)}
          selectedMarkerId={selected?.marker.id}
          onMarkerSelect={select}
        />
      ) : (
        !list && <CatalogEmpty message="Mapa indisponível para esta cidade. Consulte a Lista." />
      )}
      {!list && selection}
      {list && !!visible.length && (
        <>
          <Text style={styles.note}>
            {origin ? 'Por proximidade aproximada' : 'Por ordem alfabética'}
          </Text>
          {visible.map(({ company, location, categories, distance, marker }) => {
            if (marker.id === selected?.marker.id) return <View key={marker.id}>{selection}</View>;
            const detail = locationLabel(location, distance);
            return (
              <CompanyCard
                key={marker.id}
                company={company}
                logoId={company.media?.id}
                context={categories.map(({ name }) => name).join(' · ')}
                cityLabel={detail}
                accessibilityLabel={company.name + ' · ' + detail}
                onPress={() => select(marker.id)}
              />
            );
          })}
        </>
      )}
      {remote && <CatalogQueryState query={map} />}
      {!visible.length && (!remote || map.isSuccess) && <CatalogEmpty message={emptyMessage} />}
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs },
  action: { flexGrow: 1, flexBasis: '44%' },
  note: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
  selection: { gap: tokens.spacing.xs },
});
