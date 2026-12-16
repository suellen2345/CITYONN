import { useLocalSearchParams } from 'expo-router';

import { CategoryScreen } from '@/features/categories/category-screen';
import { launchCatalogData } from '@/services/catalog/mock-catalog';

export function generateStaticParams() {
  return launchCatalogData.catalog.categoryPages
    .filter(({ slug }) => slug !== 'beleza')
    .map(({ slug }) => ({ slug }));
}

export default function CategoryRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <CategoryScreen slug={slug} />;
}
