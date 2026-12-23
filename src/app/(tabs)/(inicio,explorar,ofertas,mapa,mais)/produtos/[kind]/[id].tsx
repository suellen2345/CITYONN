import { useLocalSearchParams } from 'expo-router';

import { ProductDetailScreen } from '@/features/products/product-detail-screen';

export default function ProductRoute() {
  const { kind, id } = useLocalSearchParams<{ kind?: string; id?: string }>();
  const valid = (kind === 'catalogo' || kind === 'anuncio') && typeof id === 'string';
  return <ProductDetailScreen destination={valid ? { kind, id } : { kind: 'catalogo', id: '' }} />;
}
