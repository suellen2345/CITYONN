import { useLocalSearchParams } from 'expo-router';

import { CategoryOffersScreen } from '@/features/offers/category-offers-screen';
import { launchCatalogData } from '@/services/catalog/mock-catalog';

export function generateStaticParams() {
  return launchCatalogData.catalog.categoryPages.map(({ slug }) => ({ slug }));
}

export default function CategoryOffersRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <CategoryOffersScreen slug={slug} />;
}
