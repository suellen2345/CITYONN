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

function CitySearch({ catalog }: { catalog: CityCatalog }) {
  const router = useRouter();
  const { city } = catalog;
  const [term, setTerm] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({});
  const [expanded, setExpanded] = useState(false);
  const [page, setPage] = useState(0);
  const query = normalizeSearch(term);
  const documents = projectSearchDocuments(catalog);
  const matches = searchCatalog(documents, query);
  const results = groupProductHits(catalog, filterSearch(matches, filters));
  const typeMatches = filterSearch(matches, { type: filters.type });
  const categories = catalog.categories.filter(
    ({ id }) =>
      typeMatches.some(({ classifications }) =>
        classifications.some(({ categoryId }) => id === categoryId),
      ) || id === filters.categoryId,
  );
  const subcategories = catalog.subcategories.filter(
    ({ id, categoryId }) =>
      categoryId === filters.categoryId &&
      (id === filters.subcategoryId ||
        typeMatches.some(({ classifications }) =>
          classifications.some(({ subcategoryId }) => id === subcategoryId),
        )),
  );
  const type = filters.type;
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
          <View style={styles.filters}>
            {([undefined, ...SEARCH_TYPES] as const).map((id) => (
              <CatalogAction
                key={id ?? 'all'}
                label={id ? LABELS[id] : 'Todos'}
                accessibilityState={{ selected: id === type }}
                tone={id === type ? 'brand' : 'neutral'}
                style={styles.type}
                onPress={() => chooseType(id)}
              />
            ))}
          </View>
          <View style={styles.filters}>
            {(categories.length > 0 || !!order) && (
              <CatalogAction
                label={expanded ? 'Fechar filtros' : 'Filtros'}
                tone="neutral"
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
                  tone={filters.order ? 'brand' : 'neutral'}
                  accessibilityState={{ selected: !!filters.order }}
                  onPress={() => update({ order: filters.order ? undefined : order })}
                />
              )}
            </View>
          )}
        </View>
      )}
      {!documents.length ? (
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
            ? items.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
            : items.slice(0, PREVIEW_SIZE)
          ).map((hit) =>
            hit.type === 'product-card' ? (
              <ProductCard key={hit.id} entry={hit.product} onOpen={open} />
            ) : hit.type !== 'products' ? (
              <SearchResult key={hit.id} hit={hit} catalog={catalog} date={date} open={open} />
            ) : null,
          )}
          {!type && items.length > PREVIEW_SIZE && (
            <CatalogAction
              label={'Ver todos: ' + LABELS[id]}
              tone="text"
              style={styles.inline}
              onPress={() => chooseType(id)}
            />
          )}
        </View>
      ))}
      {!!type && results.length > PAGE_SIZE && (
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
  type: { paddingHorizontal: tokens.spacing.sm },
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
