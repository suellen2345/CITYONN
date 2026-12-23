import { useLocalSearchParams } from 'expo-router';

import { CategoryOffersScreen } from '@/features/offers/category-offers-screen';

export default function CategoryOffersRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <CategoryOffersScreen slug={slug} />;
}
