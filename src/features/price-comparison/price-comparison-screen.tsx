import { useRouter, useSegments } from 'expo-router';
import { useState } from 'react';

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
  const eligible = discoverProducts(catalog)
    .filter((entry) => entry.kind === 'catalogo')
    .filter((entry) => entry.quotes.length >= 2);
  const results = eligible.filter((entry) =>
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
        onChangeText={setQuery}
        onClear={() => setQuery('')}
      />
      {results.length ? (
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
            eligible.length
              ? 'Nenhum produto encontrado com este termo.'
              : 'Nenhum produto tem preços atualizados em dois estabelecimentos nesta cidade.'
          }
        />
      )}
    </CatalogScreen>
  );
}
