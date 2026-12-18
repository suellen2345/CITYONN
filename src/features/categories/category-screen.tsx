import { useRouter, useSegments } from 'expo-router';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { useCatalogCity } from '@/features/location/catalog-city';
import { publicDetailPath } from '@/features/navigation/public-tabs';

import { resolveCategoryContent } from './category-content';
import { CategoryControls } from './category-controls';
import { CATEGORY_MODELS } from './category-models';

export function CategoryScreen({ slug }: { slug: string }) {
  const router = useRouter();
  const segments: readonly string[] = useSegments();
  const bottomSafeArea = !segments.includes('(explorar)');
  const { city, catalog } = useCatalogCity();
  const content = resolveCategoryContent(catalog, slug);

  if (!content)
    return (
      <CatalogScreen title="Categorias" showBack bottomSafeArea={bottomSafeArea} editorial>
        <CatalogEmpty message="Categoria indisponível nesta cidade." />
      </CatalogScreen>
    );

  const { category } = content;
  const Model = CATEGORY_MODELS[category.model];
  return (
    <CatalogScreen
      title={category.name}
      subtitle={city.name + ' – ' + city.state}
      showBack
      bottomSafeArea={bottomSafeArea}
      editorial
    >
      <CategoryControls
        key={city.id + ':' + category.id}
        content={content}
        timezone={city.timezone}
      >
        {(filtered, segment, onSegment) => (
          <Model
            content={filtered}
            catalog={catalog}
            openService={(id) =>
              router.push({ pathname: publicDetailPath(segments, 'servicos/[id]'), params: { id } })
            }
            openProduct={(params) =>
              router.push({
                pathname: publicDetailPath(segments, 'produtos/[kind]/[id]'),
                params,
              })
            }
            original={content}
            segment={segment}
            onSegment={onSegment}
            timezone={city.timezone}
            openProfile={(id) =>
              router.push({
                pathname: publicDetailPath(segments, 'estabelecimentos/[id]'),
                params: { id },
              })
            }
            openPromotion={(id) =>
              router.push({
                pathname: publicDetailPath(segments, 'promocoes/[id]'),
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
        )}
      </CategoryControls>
    </CatalogScreen>
  );
}
