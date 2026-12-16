import { useRouter, useSegments } from 'expo-router';

import { CatalogScreen } from '@/components/catalog-screen';
import { CategoryGrid } from '@/components/category-grid';
import { SectionTitle } from '@/components/section-title';
import { categoryDestination } from '@/features/categories/category-destination';
import { useCatalogCity } from '@/features/location/catalog-city';

export function ExploreScreen() {
  const router = useRouter();
  const segments = useSegments();
  const { catalog } = useCatalogCity();
  return (
    <CatalogScreen title="Explorar" editorial>
      <SectionTitle title="Categorias" compact />
      <CategoryGrid
        categories={catalog.categories}
        onCategoryPress={({ id }) => {
          const destination = categoryDestination(catalog, id, segments);
          if (destination) router.navigate(destination);
        }}
      />
    </CatalogScreen>
  );
}
