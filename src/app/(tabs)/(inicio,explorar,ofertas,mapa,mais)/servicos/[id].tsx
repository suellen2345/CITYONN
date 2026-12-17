import { useLocalSearchParams } from 'expo-router';

import { ServiceDetailScreen } from '@/features/business/service-detail-screen';
import { launchCatalogData } from '@/services/catalog/mock-catalog';

export function generateStaticParams() {
  return launchCatalogData.catalog.services.map(({ id }) => ({ id }));
}

export default function ServiceRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <ServiceDetailScreen id={typeof id === 'string' ? id : ''} />;
}
