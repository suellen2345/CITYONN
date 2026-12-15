import type { Href } from 'expo-router';
import type { CityCatalog } from '@/services/catalog/catalog-source';

export function categoryDestination(catalog: CityCatalog, id: string): Href | undefined {
  const page = catalog.categoryPages.find(({ category }) => category.id === id);
  if (!page) return;
  if (page.slug === 'beleza') return '/beleza';
  return { pathname: '/categorias/[slug]', params: { slug: page.slug } };
}
