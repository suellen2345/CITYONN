import { useRouter, useSegments } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import { useState } from 'react';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { VisualSelector } from '@/components/visual-selector';
import { CompanyCard } from '@/features/categories/company-card';
import { publicDetailPath } from '@/features/navigation/public-tabs';

import { useCatalogCity } from './catalog-city';
import { cityViewport, formatDistance, orderByProximity } from '@/utils/geography';
import { useConsumerLocation } from './location-provider';
import { MapPanel } from './map-panel';

export function LocationScreen() {
  const router = useRouter();
  const focused = useIsFocused();
  const segments = useSegments();
  const { city, catalog } = useCatalogCity();
  const { state, refresh } = useConsumerLocation();
  const { origin, outside, viewport } = cityViewport(
    city,
    state.status === 'available' ? state.position.coordinates : undefined,
  );
  const [filter, setFilter] = useState('Todas');
  const entries = catalog.mapLocations.flatMap((location) => {
    const company = catalog.establishments.find(({ id }) => id === location.businessId);
    if (!company) return [];
    const categories = catalog.categories
      .filter(({ id }) =>
        catalog.classifications.some(
          (link) => link.businessId === company.id && link.categoryId === id,
        ),
      )
      .map(({ name }) => name);
    return [{ company, location, categories }];
  });
  const categories = [...new Set(entries.flatMap((entry) => entry.categories))];
  const visible = orderByProximity(
    entries.filter((entry) => filter === 'Todas' || entry.categories.includes(filter)),
    origin,
  );

  return (
    <CatalogScreen title="Mapa" subtitle={city.name + ' – ' + city.state} editorial>
      {categories.length > 0 && (
        <VisualSelector
          options={['Todas', ...categories]}
          label="Categoria no mapa"
          selection={filter}
          onSelect={setFilter}
          variant="chips"
        />
      )}
      {city.geography && viewport ? (
        <MapPanel
          key={city.id}
          focused={focused}
          locating={['initial', 'checking', 'granted', 'locating'].includes(state.status)}
          initialRegion={viewport}
          cityRegion={{ ...city.geography.viewport, center: city.geography.center }}
          position={origin && state.status === 'available' ? state.position : undefined}
        />
      ) : (
        <CatalogEmpty message="Mapa indisponível para esta cidade. Explore os estabelecimentos abaixo." />
      )}
      {outside && (
        <CatalogEmpty message="Você está fora da região de referência. Explore a cidade selecionada." />
      )}
      {state.status === 'blocked' && (
        <CatalogEmpty message="Para usar sua localização, revise a permissão nos ajustes do dispositivo ou do navegador." />
      )}
      {state.status === 'disabled' && (
        <CatalogEmpty message="A localização está desabilitada ou indisponível neste ambiente." />
      )}
      {(state.status === 'error' || state.status === 'unavailable') && (
        <CatalogEmpty message="Não foi possível obter sua localização." />
      )}
      <CatalogAction
        tone="secondary"
        label="Atualizar localização"
        onPress={refresh}
        disabled={state.status === 'checking' || state.status === 'locating'}
      />
      <SectionTitle compact title="Estabelecimentos com endereço público" />
      {visible.map(({ company, location, categories, distance }) => (
        <CompanyCard
          key={company.id}
          company={company}
          context={categories.join(' · ')}
          cityLabel={
            distance === null
              ? location.address
              : location.address + ' · aprox. ' + formatDistance(distance)
          }
          onPress={(id) =>
            router.navigate({
              pathname: publicDetailPath(segments, 'estabelecimentos/[id]'),
              params: { id },
            })
          }
        />
      ))}
      {!visible.length && (
        <CatalogEmpty
          message={
            entries.length
              ? 'Nenhum estabelecimento nesta categoria.'
              : 'Nenhum endereço comercial disponível nesta cidade.'
          }
        />
      )}
    </CatalogScreen>
  );
}
