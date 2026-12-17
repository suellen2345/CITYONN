import { useLocalSearchParams } from 'expo-router';

import { ProductDetailScreen } from '@/features/products/product-detail-screen';
import { launchCatalogData } from '@/services/catalog/mock-catalog';
import { discoverProducts } from '@/services/catalog/product-discovery';

export function generateStaticParams() {
  const { catalog } = launchCatalogData;
  return [
    ...discoverProducts(catalog)
      .filter(({ kind }) => kind === 'catalogo')
      .map(({ kind, id }) => ({ kind, id })),
    ...catalog.listings.map(({ id }) => ({ kind: 'anuncio', id })),
  ];
}

export default function ProductRoute() {
  const { kind, id } = useLocalSearchParams<{ kind?: string; id?: string }>();
  const valid = (kind === 'catalogo' || kind === 'anuncio') && typeof id === 'string';
  return <ProductDetailScreen destination={valid ? { kind, id } : { kind: 'catalogo', id: '' }} />;
}
