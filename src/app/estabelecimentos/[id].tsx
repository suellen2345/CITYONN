import { useLocalSearchParams } from 'expo-router';

import { EstablishmentDetailScreen } from '@/features/categories/establishment-detail-screen';
import { launchCatalogData } from '@/services/catalog/mock-catalog';

export function generateStaticParams() {
  const { catalog } = launchCatalogData;
  const ids = new Set(catalog.establishments.map(({ id }) => id));
  for (const page of catalog.categoryPages) {
    const entries = page.variant === 'services' ? page.services : page.companies;
    for (const { id } of entries) ids.add(id);
  }
  return [...ids].map((id) => ({ id }));
}

export default function EstablishmentRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EstablishmentDetailScreen id={id} />;
}
