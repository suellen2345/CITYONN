import { useLocalSearchParams } from 'expo-router';

import { PromotionDetailScreen } from '@/features/publications/promotion-detail-screen';
import { launchCatalogData } from '@/services/catalog/mock-catalog';

export function generateStaticParams() {
  return launchCatalogData.catalog.promotionalOffers.map(({ id }) => ({ id }));
}

export default function PromotionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PromotionDetailScreen id={id} />;
}
