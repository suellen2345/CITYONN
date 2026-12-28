import { useState, type ReactNode } from 'react';
import { CatalogAction } from '@/components/catalog-action';
import { CatalogQueryState } from '@/components/catalog-query-state';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { addCards } from '@/services/catalog/remote-projections';
import type { CityCatalog } from '@/services/catalog/catalog-source';
import type { PublicCatalogResultV1 } from '@/services/catalog/transport/public-v1';
import { parsePrice, type Filters, type Segment } from './category-filters';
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
  const { city, catalog: base } = useCatalogCity();
  const remote = !!base.isRemote;
  const selectedCategory = base.categories.find((item) => item.slug === slug);
  const agenda = selectedCategory?.model === 'events';
  const initial = usePublicCatalogQuery(
    'get_category_content_v1',
    {
      p_city_id: city.id,
      p_category_slug: slug,
      p_segment: agenda ? 'events' : 'all',
    },
    remote && !!selectedCategory,
  );
  const catalog = initial.data ? projectCategory(base, initial.data) : base;
  const content = resolveCategoryContent(catalog, slug);

  if (remote && selectedCategory && (initial.isPending || initial.isError))
    return (
      <CatalogScreen
        title={selectedCategory.name}
        showBack
        bottomSafeArea={bottomSafeArea}
        editorial
      >
        <CatalogQueryState query={initial} />
      </CatalogScreen>
    );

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
        remote={remote}
      >
        {(filtered, segment, onSegment, filters) => (
          <CategoryResults
            key={JSON.stringify([city.id, slug, segment, filters])}
            base={base}
            slug={slug}
            filters={filters}
            segment={segment}
          >
            {(result, scoped) => (
              <Model
                content={result ?? filtered}
                catalog={scoped ?? catalog}
                openService={(id) =>
                  router.push({
                    pathname: publicDetailPath(segments, 'servicos/[id]'),
                    params: { id },
                  })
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
          </CategoryResults>
        )}
      </CategoryControls>
    </CatalogScreen>
  );
}

function projectCategory(base: CityCatalog, data: PublicCatalogResultV1) {
  const projected = addCards(
    base,
    Object.values(data.groups).flatMap((group) => group.items),
  );
  return { ...projected, projectedAt: Date.parse(data.meta.server_time) };
}

function CategoryResults({
  base,
  slug,
  segment,
  filters,
  children,
}: {
  base: CityCatalog;
  slug: string;
  segment: Segment;
  filters?: Filters;
  children: (result?: ReturnType<typeof resolveCategoryContent>, scoped?: CityCatalog) => ReactNode;
}) {
  const [cursor, setCursor] = useState<string>();
  const model = base.categories.find((category) => category.slug === slug)?.model;
  const useAgenda = model === 'events';
  const kind = segment === 'overview' ? 'all' : segment === 'profiles' ? 'businesses' : segment;
  const attendance = filters?.attendance;
  const pricing = filters?.priceMode;
  const category = usePublicCatalogQuery(
    'get_category_content_v1',
    {
      p_city_id: base.city.id,
      p_category_slug: slug,
      p_term: filters?.query.trim() || undefined,
      p_segment: kind,
      p_subcategory_ids: filters?.subcategories.length ? [...filters.subcategories] : undefined,
      p_advertiser_id: filters?.advertiser,
      p_min_price_cents: parsePrice(filters?.min),
      p_max_price_cents: parsePrice(filters?.max),
      p_only_offers: filters?.onlyOffers,
      p_pricing_type:
        pricing === 'fixed' || pricing === 'from' || pricing === 'quote' ? pricing : undefined,
      p_attendance:
        attendance === 'onsite' || attendance === 'home' || attendance === 'remote'
          ? attendance
          : undefined,
      p_event_period: filters?.period,
      p_free_only: filters?.free,
      p_order: filters?.order ? (kind === 'offers' ? 'validity' : 'price') : undefined,
      p_cursor: cursor,
    },
    !!filters && (!useAgenda || !!filters.query.trim()),
  );
  const events = usePublicCatalogQuery(
    'list_events_v1',
    {
      p_city_id: base.city.id,
      p_category_slug: slug,
      p_event_period: filters?.period,
      p_free_only: filters?.free,
      p_cursor: cursor,
      p_subcategory_ids: filters?.subcategories.length ? [...filters.subcategories] : undefined,
    },
    !!filters && useAgenda && !filters.query.trim(),
  );
  if (!filters) return children();
  const useEventList = useAgenda && !filters.query.trim();
  const active = useEventList ? events : category;
  if (active.isPending || active.isError) return <CatalogQueryState query={active} />;
  const scoped =
    useEventList && events.data
      ? addCards(base, events.data.items)
      : category.data
        ? projectCategory(base, category.data)
        : undefined;
  const content = scoped && resolveCategoryContent(scoped, slug);
  if (!content) return <CatalogEmpty message="Nenhum conteúdo disponível nesta categoria." />;
  const hasResults =
    segment === 'overview'
      ? [content.profiles, content.products, content.offers, content.services].some(
          (group) => group.length > 0,
        )
      : content[segment].length > 0;
  const next = useEventList
    ? events.data?.page_info.next_cursor
    : kind === 'all'
      ? undefined
      : category.data?.groups[kind]?.page_info.next_cursor;
  return (
    <>
      {!hasResults && !useAgenda ? (
        <CatalogEmpty
          message={
            filters.query.trim()
              ? 'Nenhum resultado para esta busca na categoria.'
              : 'Nenhum resultado com os filtros selecionados.'
          }
        />
      ) : (
        children(content, scoped)
      )}
      {!!cursor && (
        <CatalogAction label="Primeira página" tone="text" onPress={() => setCursor(undefined)} />
      )}
      {!!next && (
        <CatalogAction label="Próxima página" tone="neutral" onPress={() => setCursor(next)} />
      )}
    </>
  );
}
