import { useLocalSearchParams } from 'expo-router';

import { CategoryOffersScreen } from '@/features/offers/category-offers-screen';
import { MOCK_CATEGORY_PAGES } from '@/services/catalog/category-pages';

export function generateStaticParams() {
  return MOCK_CATEGORY_PAGES.map(({ slug }) => ({ slug }));
}

export default function CategoryOffersRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <CategoryOffersScreen slug={slug} />;
}
