import { useLocalSearchParams } from 'expo-router';

import { CouponDetailScreen } from '@/features/publications/coupon-detail-screen';
import { launchCatalogData } from '@/services/catalog/mock-catalog';

export function generateStaticParams() {
  return launchCatalogData.catalog.coupons.map(({ id }) => ({ id }));
}

export default function CouponRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CouponDetailScreen id={id} />;
}
