import { useLocalSearchParams } from 'expo-router';

import { EstablishmentDetailScreen } from '@/features/categories/establishment-detail-screen';
import { launchCatalogData } from '@/services/catalog/mock-catalog';

export function generateStaticParams() {
  return launchCatalogData.catalog.establishments.map(({ id }) => ({ id }));
}

export default function EstablishmentRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EstablishmentDetailScreen id={id} />;
}
