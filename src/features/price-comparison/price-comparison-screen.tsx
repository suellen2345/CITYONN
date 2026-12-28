import { useRouter, useSegments } from 'expo-router';
import { useState } from 'react';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogQueryState } from '@/components/catalog-query-state';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { projectIdentity } from '@/services/catalog/remote-projections';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { SearchField } from '@/components/search-field';
import { useCatalogCity } from '@/features/location/catalog-city';
import { publicDetailPath } from '@/features/navigation/public-tabs';
import { ProductCard } from '@/features/products/product-card';
import { discoverProducts } from '@/services/catalog/product-discovery';
import { matchesSearch } from '@/utils/search-match';

export function PriceComparisonScreen() {
  const router = useRouter();
  const segments = useSegments();
  const { catalog, city } = useCatalogCity();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState<string>();
  const remote = !!catalog.isRemote;
  const comparable = usePublicCatalogQuery(
    'list_comparable_products_v1',
    {
      p_city_id: city.id,
      p_term: query.trim() || undefined,
      p_cursor: cursor,
    },
    remote,
  );
  const eligible = discoverProducts(catalog)
    .filter((entry) => entry.kind === 'catalogo')
    .filter((entry) => entry.quotes.length >= 2);
  const results = remote
    ? (comparable.data?.items.map((item) => ({
        kind: 'catalogo' as const,
        id: item.id,
        product: projectIdentity(item),
        listings: [],
        quotes: [],
        lowest: item.minimum_cents,
        establishmentCount: item.establishment_count,
      })) ?? [])
    : eligible.filter((entry) =>
        matchesSearch(query, [entry.product.name, entry.product.brand, entry.product.model]),
      );
  return (
    <CatalogScreen
      title="Comparar preços"
      subtitle={city.name + ' – ' + city.state}
      showBack
      editorial
    >
      <SearchField
        accessibilityLabel="Buscar produto para comparar"
        placeholder="Nome ou marca"
        value={query}
        onChangeText={(value) => {
          setQuery(value);
          setCursor(undefined);
        }}
        onClear={() => {
          setQuery('');
          setCursor(undefined);
        }}
      />
      {remote && (comparable.isPending || comparable.isError) ? (
        <CatalogQueryState query={comparable} />
      ) : results.length ? (
        results.map((entry) => (
          <ProductCard
            key={entry.id}
            entry={entry}
            onOpen={(params) =>
              router.push({ pathname: publicDetailPath(segments, 'produtos/[kind]/[id]'), params })
            }
          />
        ))
      ) : (
        <CatalogEmpty
          message={
            (remote ? query.trim().length > 0 : eligible.length > 0)
              ? 'Nenhum produto encontrado com este termo.'
              : 'Nenhum produto tem preços atualizados em dois estabelecimentos nesta cidade.'
          }
        />
      )}
      {!!cursor && (
        <CatalogAction label="Primeira página" tone="text" onPress={() => setCursor(undefined)} />
      )}
      {!!comparable.data?.page_info.next_cursor && (
        <CatalogAction
          label="Próxima página"
          tone="neutral"
          onPress={() => setCursor(comparable.data?.page_info.next_cursor ?? undefined)}
        />
      )}
    </CatalogScreen>
  );
}
