import { useRouter, useSegments } from 'expo-router';
import { useState } from 'react';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { VisualSelector } from '@/components/visual-selector';
import { CompanyCard } from '@/features/categories/company-card';
import { publicDetailPath } from '@/features/navigation/public-tabs';

import { useCatalogCity } from './catalog-city';
import { IllustratedMap } from './illustrated-map';

export function LocationScreen() {
  const router = useRouter();
  const segments = useSegments();
  const { city, catalog } = useCatalogCity();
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
  const visible = entries.filter(
    (entry) => filter === 'Todas' || entry.categories.includes(filter),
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
      <IllustratedMap />
      <SectionTitle compact title="Estabelecimentos com endereço público" />
      {visible.map(({ company, location, categories }) => (
        <CompanyCard
          key={company.id}
          company={company}
          context={categories.join(' · ')}
          cityLabel={location.address}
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
