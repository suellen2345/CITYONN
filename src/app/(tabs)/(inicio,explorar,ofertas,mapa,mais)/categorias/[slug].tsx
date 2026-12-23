import { useLocalSearchParams } from 'expo-router';

import { CategoryScreen } from '@/features/categories/category-screen';

export default function CategoryRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <CategoryScreen slug={slug} />;
}
