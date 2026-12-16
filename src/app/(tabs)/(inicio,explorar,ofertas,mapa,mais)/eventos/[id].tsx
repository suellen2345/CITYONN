import { useLocalSearchParams } from 'expo-router';

import { EventDetailScreen } from '@/features/location/event-detail-screen';
import { launchCatalogData } from '@/services/catalog/mock-catalog';

export function generateStaticParams() {
  return launchCatalogData.catalog.events.map(({ id }) => ({ id }));
}

export default function EventRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EventDetailScreen id={id} />;
}
