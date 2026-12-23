import { useLocalSearchParams } from 'expo-router';

import { PromotionDetailScreen } from '@/features/publications/promotion-detail-screen';

export default function PromotionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PromotionDetailScreen id={id} />;
}
