import { useRouter, useSegments } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogQueryState } from '@/components/catalog-query-state';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { CategoryGrid } from '@/components/category-grid';
import { SectionTitle } from '@/components/section-title';
import { categoryDestination } from '@/features/categories/category-destination';
import { CompanyCard } from '@/features/categories/company-card';
import { useCatalogCity } from '@/features/location/catalog-city';
import { tokens } from '@/theme';

import { publicDetailPath } from './public-tabs';

export function ExploreScreen() {
  const router = useRouter();
  const segments = useSegments();
  const { city, catalog } = useCatalogCity();
  const explore = usePublicCatalogQuery(
    'get_explore_v1',
    { p_city_id: city.id },
    !!catalog.isRemote,
  );
  const agenda = catalog.isRemote
    ? explore.data?.agenda
    : catalog.categories.find((category) => category.model === 'events');
  const byCategory = catalog.categoryPages.flatMap((page) => {
    if (page.variant === 'events') return [];
    const first = page.variant === 'services' ? page.services[0] : page.companies[0];
    return first ? [{ ...first, categoryName: page.category.name }] : [];
  });
  const businesses =
    (catalog.isRemote
      ? (explore.data?.businesses.map((item) => ({
          id: item.advertiser.id,
          name: item.advertiser.name,
          categoryName: item.category_name,
          logoId: item.media?.logo?.id,
        })) ?? [])
      : undefined) ??
    [...new Map(byCategory.map((company) => [company.id, company])).values()].slice(0, 4);

  function openCategory(id: string) {
    const destination = categoryDestination(catalog, id, segments);
    if (destination) router.navigate(destination);
  }

  return (
    <CatalogScreen title="Explorar" subtitle={city.name + ' – ' + city.state} editorial>
      <CatalogAction
        label="Busca global"
        icon="search"
        tone="search"
        onPress={() => router.navigate('/busca')}
      />
      <View style={styles.section}>
        <SectionTitle title="Categorias" compact />
        {catalog.categories.length ? (
          <CategoryGrid
            discovery
            categories={catalog.categories}
            onCategoryPress={({ id }) => openCategory(id)}
          />
        ) : (
          <CatalogEmpty message="Nenhuma categoria disponível nesta cidade." />
        )}
      </View>
      {agenda && (
        <CatalogAction
          label="Agenda de eventos"
          icon="calendar"
          tone="neutral"
          style={styles.agenda}
          onPress={() => openCategory(agenda.id)}
        />
      )}
      <View style={styles.section}>
        <SectionTitle title="Negócios da cidade" compact />
        {catalog.isRemote && (explore.isPending || explore.isError) ? (
          <CatalogQueryState query={explore} />
        ) : businesses.length ? (
          businesses.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              logoId={
                ('logoId' in company && typeof company.logoId === 'string'
                  ? company.logoId
                  : undefined) ??
                catalog.establishments.find(({ id }) => id === company.id)?.media?.id
              }
              context={company.categoryName}
              onPress={(id) =>
                router.navigate({
                  pathname: publicDetailPath(segments, 'estabelecimentos/[id]'),
                  params: { id },
                })
              }
            />
          ))
        ) : (
          <CatalogEmpty message="Ainda não há anunciantes disponíveis nesta cidade." />
        )}
      </View>
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  agenda: { justifyContent: 'flex-start', backgroundColor: tokens.colors.card },
  section: { gap: tokens.spacing.sm },
});
