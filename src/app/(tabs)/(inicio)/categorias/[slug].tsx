import { useLocalSearchParams } from 'expo-router';

import { CategoryScreen } from '@/features/categories/category-screen';
import { MOCK_CATEGORY_PAGES } from '@/services/catalog/category-pages';

export function generateStaticParams() {
  return MOCK_CATEGORY_PAGES.filter(({ slug }) => slug !== 'beleza').map(({ slug }) => ({ slug }));
}

export default function CategoryRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <CategoryScreen slug={slug} />;
}
