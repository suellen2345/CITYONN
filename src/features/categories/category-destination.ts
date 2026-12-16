import type { Href } from 'expo-router';

import { publicDetailPath } from '@/features/navigation/public-tabs';
import type { CityCatalog } from '@/services/catalog/catalog-source';

export function categoryDestination(
  catalog: CityCatalog,
  id: string,
  segments: readonly string[],
): Href | undefined {
  const page = catalog.categoryPages.find(({ category }) => category.id === id);
  if (!page) return;
  return { pathname: publicDetailPath(segments, 'categorias/[slug]'), params: { slug: page.slug } };
}
