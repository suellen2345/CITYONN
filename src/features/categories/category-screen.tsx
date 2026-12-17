import { useRouter, useSegments } from 'expo-router';
import { Text, StyleSheet } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { useCatalogCity } from '@/features/location/catalog-city';
import { publicDetailPath } from '@/features/navigation/public-tabs';
import { tokens } from '@/theme';

import { resolveCategoryContent } from './category-content';
import { CATEGORY_MODELS } from './category-models';

export function CategoryScreen({ slug }: { slug: string }) {
  const router = useRouter();
  const segments = useSegments();
  const { city, catalog } = useCatalogCity();
  const content = resolveCategoryContent(catalog, slug);

  if (!content)
    return (
      <CatalogScreen title="Categorias" showBack editorial>
        <CatalogEmpty message="Categoria indisponível nesta cidade." />
      </CatalogScreen>
    );

  const { category, subcategories } = content;
  const Model = CATEGORY_MODELS[category.model];
  return (
    <CatalogScreen
      title={category.name}
      subtitle={city.name + ' – ' + city.state}
      showBack
      editorial
    >
      {subcategories.length > 0 && (
        <Text style={styles.types}>{subcategories.map(({ name }) => name).join(' · ')}</Text>
      )}
      <Model
        key={category.id}
        content={content}
        timezone={city.timezone}
        openProfile={(id) =>
          router.push({
            pathname: publicDetailPath(segments, 'estabelecimentos/[id]'),
            params: { id },
          })
        }
        openOffers={() =>
          router.push({
            pathname: publicDetailPath(segments, 'ofertas-da-categoria/[slug]'),
            params: { slug },
          })
        }
      />
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  types: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
});
