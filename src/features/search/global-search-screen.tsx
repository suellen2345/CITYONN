import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { SearchField } from '@/components/search-field';
import { SectionTitle } from '@/components/section-title';
import { VisualSelector } from '@/components/visual-selector';
import { ProductCard } from '@/features/products/product-card';
import { groupProductHits } from '@/services/catalog/product-discovery';
import { CatalogQueryState } from '@/components/catalog-query-state';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { addCards } from '@/services/catalog/remote-projections';
import { useCatalogCity } from '@/features/location/catalog-city';
import type { CityCatalog } from '@/services/catalog/catalog-source';
import {
  SEARCH_TYPES,
  filterSearch,
  projectSearchDocuments,
  searchCatalog,
  type SearchFilters,
  type SearchType,
} from '@/services/catalog/global-search';
import { tokens } from '@/theme';
import { normalizeSearch } from '@/utils/search-match';

import type { SearchDestination } from './search-destination-screen';
import { SearchResult } from './search-result';

const LABELS = {
  products: 'Produtos',
  businesses: 'Negócios',
  services: 'Serviços',
  offers: 'Ofertas',
  coupons: 'Cupons',
  events: 'Eventos',
};
const PREVIEW_SIZE = 2;
const PAGE_SIZE = 12;

export function GlobalSearchScreen() {
  const { catalog, city } = useCatalogCity();
  return <CitySearch key={city.id} catalog={catalog} />;
}

function CitySearch({ catalog: base }: { catalog: CityCatalog }) {
  const router = useRouter();
  const { city } = base;
  const [term, setTerm] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({});
  const [expanded, setExpanded] = useState(false);
  const [page, setPage] = useState(0);
  const [cursors, setCursors] = useState<string[]>([]);
  const query = normalizeSearch(term);
  const remote = !!base.isRemote;
  const search = usePublicCatalogQuery(
    'search_public_catalog_v1',
    {
      p_city_id: city.id,
      p_term: term.trim(),
      p_segment: filters.type ?? 'all',
      p_category_slug: base.categories.find(({ id }) => id === filters.categoryId)?.slug,
      p_subcategory_ids: filters.subcategoryId ? [filters.subcategoryId] : undefined,
      p_order: filters.order,
      p_limit: PAGE_SIZE,
      p_cursor: page ? cursors[page - 1] : undefined,
    },
    remote && !!query,
  );
  const group = filters.type ? search.data?.groups[filters.type] : undefined;
  const next = group?.page_info.next_cursor;
  const cards = Object.values(search.data?.groups ?? {}).flatMap((item) => item.items);
  const catalog = remote
    ? {
        ...addCards(base, cards),
        coupons: cards.flatMap((card) =>
          card.segment === 'coupons'
            ? [
                {
                  id: card.id,
                  name: card.title,
                  establishmentId: card.advertiser.id,
                  startsAt: search.data?.meta.server_time ?? '',
                  endsAt: card.valid_until,
                  categoryId: card.classifications[0]?.category_id ?? '',
                  status: 'published' as const,
                  moderated: false,
                  benefit: card.title,
                  conditions: '',
                },
              ]
            : [],
        ),
      }
    : base;
  const documents = projectSearchDocuments(catalog);
  const matches = remote
    ? cards.flatMap((card) => {
        const hit = documents.find(
          ({ hit }) => hit.id === card.id && hit.type === card.segment,
        )?.hit;
        return hit ? [hit] : [];
      })
    : searchCatalog(documents, query);
  const results = groupProductHits(catalog, remote ? matches : filterSearch(matches, filters));
  const typeMatches = filterSearch(matches, { type: filters.type });
  const categories = catalog.categories.filter(
    ({ id }) =>
      remote ||
      typeMatches.some(({ classifications }) =>
        classifications.some(({ categoryId }) => id === categoryId),
      ) ||
      id === filters.categoryId,
  );
  const subcategories = catalog.subcategories.filter(
    ({ id, categoryId }) =>
      categoryId === filters.categoryId &&
      (remote ||
        id === filters.subcategoryId ||
        remote ||
        typeMatches.some(({ classifications }) =>
          classifications.some(({ subcategoryId }) => id === subcategoryId),
        )),
  );
  const type = filters.type;
  const typeLabels: [string, ...string[]] = ['Todos', ...SEARCH_TYPES.map((id) => LABELS[id])];
  const order =
    type === 'events' ? 'date' : type === 'offers' || type === 'coupons' ? 'validity' : undefined;
  const orderLabel = order === 'date' ? 'Mais próximos no calendário' : 'Validade mais próxima';
  const date = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: city.timezone,
  });
  const update = (patch: SearchFilters) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(0);
  };
  const chooseType = (next?: SearchType) => update({ type: next, order: undefined });
  const clearTerm = () => {
    setTerm('');
    setPage(0);
  };
  const active = !!(type || filters.categoryId || filters.subcategoryId || filters.order);
  const currentPage = Math.min(page, Math.max(0, Math.ceil(results.length / PAGE_SIZE) - 1));
  const open = (destination: SearchDestination) => {
    router.push({ pathname: '/resultado-da-busca', params: { ...destination, cityId: city.id } });
  };
  const groups = (type ? [type] : SEARCH_TYPES).flatMap((id) => {
    const items = results.filter(
      (hit) => (hit.type === 'product-card' ? 'products' : hit.type) === id,
    );
    return items.length ? [{ id, items }] : [];
  });
  return (
    <CatalogScreen
      title="Busca global"
      subtitle={city.name + ' – ' + city.state}
      showBack
      editorial
    >
      <SearchField
        autoFocus
        accessibilityLabel="Buscar no CITYONN"
        placeholder="O que você procura?"
        value={term}
        returnKeyType="search"
        onChangeText={(value) => {
          setTerm(value);
          setPage(0);
        }}
        onClear={clearTerm}
      />
      {(!!query || active) && (
        <View style={styles.group}>
          <VisualSelector
            label="Tipos de resultado"
            variant="chips"
            horizontal
            options={typeLabels}
            selection={type ? LABELS[type] : 'Todos'}
            onSelect={(label) => chooseType(SEARCH_TYPES.find((id) => LABELS[id] === label))}
          />
          <View style={styles.filters}>
            {(categories.length > 0 || !!order) && (
              <CatalogAction
                label={expanded ? 'Fechar filtros' : 'Filtros'}
                tone="neutral"
                accessibilityState={{ expanded }}
                onPress={() => setExpanded(!expanded)}
              />
            )}
            {filters.categoryId && (
              <CatalogAction
                label={
                  (categories.find(({ id }) => id === filters.categoryId)?.name ?? 'Categoria') +
                  ' ×'
                }
                accessibilityLabel="Remover categoria"
                tone="neutral"
                onPress={() => update({ categoryId: undefined, subcategoryId: undefined })}
              />
            )}
            {filters.subcategoryId && (
              <CatalogAction
                label={
                  (subcategories.find(({ id }) => id === filters.subcategoryId)?.name ??
                    'Subcategoria') + ' ×'
                }
                accessibilityLabel="Remover subcategoria"
                tone="neutral"
                onPress={() => update({ subcategoryId: undefined })}
              />
            )}
            {filters.order && (
              <CatalogAction
                label={orderLabel + ' ×'}
                accessibilityLabel="Remover ordenação"
                tone="neutral"
                onPress={() => update({ order: undefined })}
              />
            )}
            {active && (
              <CatalogAction
                label="Limpar filtros"
                tone="text"
                onPress={() => {
                  setFilters({});
                  setPage(0);
                }}
              />
            )}
          </View>
          {expanded && (
            <View style={styles.panel}>
              {!!categories.length && (
                <Choice
                  label="Categoria"
                  options={categories}
                  value={filters.categoryId}
                  onSelect={(categoryId) => update({ categoryId, subcategoryId: undefined })}
                />
              )}
              {!!subcategories.length && (
                <Choice
                  label="Subcategoria"
                  options={subcategories}
                  value={filters.subcategoryId}
                  onSelect={(subcategoryId) => update({ subcategoryId })}
                />
              )}
              {!!order && (
                <CatalogAction
                  label={orderLabel}
                  tone={filters.order ? 'selected' : 'neutral'}
                  accessibilityState={{ selected: !!filters.order }}
                  onPress={() => update({ order: filters.order ? undefined : order })}
                />
              )}
            </View>
          )}
        </View>
      )}
      {remote && !!query && (search.isPending || search.isError) ? (
        <CatalogQueryState query={search} />
      ) : !remote && !documents.length ? (
        <CatalogEmpty message="Ainda não há conteúdo público nesta cidade." />
      ) : !query ? (
        <CatalogEmpty message="Busque produtos, negócios, serviços, ofertas, cupons ou eventos na sua cidade." />
      ) : !matches.length ? (
        <CatalogEmpty message="Nenhuma correspondência para este termo. Tente outro nome ou palavra." />
      ) : !results.length ? (
        <CatalogEmpty message="Nenhum resultado com os filtros selecionados." />
      ) : (
        <Text style={styles.count} accessibilityLiveRegion="polite">
          {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
        </Text>
      )}
      {groups.map(({ id, items }) => (
        <View key={id} style={styles.group}>
          <SectionTitle compact title={LABELS[id] + ' (' + items.length + ')'} />
          {(type
            ? remote
              ? items
              : items.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
            : items.slice(0, PREVIEW_SIZE)
          ).map((hit) =>
            hit.type === 'product-card' ? (
              <ProductCard key={hit.id} entry={hit.product} onOpen={open} />
            ) : hit.type !== 'products' ? (
              <SearchResult key={hit.id} hit={hit} catalog={catalog} date={date} open={open} />
            ) : null,
          )}
          {!type && (remote || items.length > PREVIEW_SIZE) && (
            <CatalogAction
              label={'Ver todos: ' + LABELS[id]}
              tone="text"
              style={styles.inline}
              onPress={() => chooseType(id)}
            />
          )}
        </View>
      ))}
      {remote && !!type && (page > 0 || next) && (
        <View style={styles.filters}>
          <CatalogAction
            label="Anterior"
            tone="neutral"
            disabled={!page}
            onPress={() => setPage(page - 1)}
          />
          <Text style={styles.count}>Página {page + 1}</Text>
          <CatalogAction
            label="Próxima"
            tone="neutral"
            disabled={!next}
            onPress={() => {
              if (!next) return;
              setCursors((current) => [...current.slice(0, page), next]);
              setPage(page + 1);
            }}
          />
        </View>
      )}
      {!remote && !!type && results.length > PAGE_SIZE && (
        <View style={styles.filters}>
          <CatalogAction
            label="Anterior"
            tone="neutral"
            disabled={currentPage === 0}
            onPress={() => setPage(currentPage - 1)}
          />
          <Text style={styles.count}>
            Página {currentPage + 1} de {Math.ceil(results.length / PAGE_SIZE)}
          </Text>
          <CatalogAction
            label="Próxima"
            tone="neutral"
            disabled={(currentPage + 1) * PAGE_SIZE >= results.length}
            onPress={() => setPage(currentPage + 1)}
          />
        </View>
      )}
    </CatalogScreen>
  );
}

function Choice({
  label,
  options,
  value,
  onSelect,
}: {
  label: string;
  options: readonly { id: string; name: string }[];
  value?: string;
  onSelect: (id?: string) => void;
}) {
  return (
    <View style={styles.group}>
      <Text style={styles.count}>{label}</Text>
      <VisualSelector
        label={label}
        variant="chips"
        options={['Todas', ...options.map(({ name }) => name)]}
        selection={options.find(({ id }) => id === value)?.name ?? 'Todas'}
        onSelect={(name) => onSelect(options.find((item) => item.name === name)?.id)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: tokens.spacing.sm },
  filters: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: tokens.spacing.sm },
  panel: {
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.card,
  },
  count: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
  inline: { alignSelf: 'flex-start', paddingHorizontal: 0 },
});
