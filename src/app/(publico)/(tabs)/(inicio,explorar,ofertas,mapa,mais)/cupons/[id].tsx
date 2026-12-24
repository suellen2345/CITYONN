import { useLocalSearchParams } from 'expo-router';

import { CouponDetailScreen } from '@/features/publications/coupon-detail-screen';

export default function CouponRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CouponDetailScreen id={id} />;
}
