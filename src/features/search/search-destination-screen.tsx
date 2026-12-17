import { useLocalSearchParams } from 'expo-router';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { EstablishmentDetailScreen } from '@/features/categories/establishment-detail-screen';
import { EventDetailScreen } from '@/features/location/event-detail-screen';
import { useCatalogCity } from '@/features/location/catalog-city';
import { CategoryOffersScreen } from '@/features/offers/category-offers-screen';

export type SearchDestination = { kind: 'perfil' | 'evento' | 'ofertas'; id: string };

export function SearchDestinationScreen() {
  const { kind, id, cityId } = useLocalSearchParams<{
    kind?: string;
    id?: string;
    cityId?: string;
  }>();
  const { city, catalog } = useCatalogCity();
  if (city.id === cityId && typeof id === 'string') {
    if (kind === 'perfil' && catalog.establishments.some((item) => item.id === id))
      return <EstablishmentDetailScreen id={id} />;
    if (kind === 'evento' && catalog.events.some((item) => item.id === id))
      return <EventDetailScreen id={id} />;
    if (kind === 'ofertas' && catalog.categories.some(({ slug }) => slug === id))
      return <CategoryOffersScreen slug={id} />;
  }
  return (
    <CatalogScreen title="Resultado indisponível" showBack editorial>
      <CatalogEmpty message="Este conteúdo não está disponível na cidade selecionada." />
    </CatalogScreen>
  );
}
