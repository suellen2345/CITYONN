import { useLocalSearchParams } from 'expo-router';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { ServiceDetailScreen } from '@/features/business/service-detail-screen';
import { EstablishmentDetailScreen } from '@/features/categories/establishment-detail-screen';
import { EventDetailScreen } from '@/features/location/event-detail-screen';
import { useCatalogCity } from '@/features/location/catalog-city';
import { ProductDetailScreen } from '@/features/products/product-detail-screen';
import { PromotionDetailScreen } from '@/features/publications/promotion-detail-screen';
import { CouponDetailScreen } from '@/features/publications/coupon-detail-screen';

export type SearchDestination = {
  kind: 'perfil' | 'evento' | 'promocao' | 'cupom' | 'catalogo' | 'anuncio' | 'servico';
  id: string;
};

export function SearchDestinationScreen() {
  const { kind, id, cityId } = useLocalSearchParams<{
    kind?: string;
    id?: string;
    cityId?: string;
  }>();
  const { city, catalog } = useCatalogCity();
  if (city.id === cityId && typeof id === 'string') {
    if (kind === 'catalogo' || kind === 'anuncio')
      return <ProductDetailScreen destination={{ kind, id }} fromSearch />;
    if (
      kind === 'perfil' &&
      (catalog.isRemote || catalog.establishments.some((item) => item.id === id))
    )
      return <EstablishmentDetailScreen id={id} fromSearch />;
    if (kind === 'servico') return <ServiceDetailScreen id={id} fromSearch />;
    if (kind === 'evento' && (catalog.isRemote || catalog.events.some((item) => item.id === id)))
      return <EventDetailScreen id={id} fromSearch />;
    if (kind === 'promocao') return <PromotionDetailScreen id={id} fromSearch />;
    if (kind === 'cupom') return <CouponDetailScreen id={id} fromSearch />;
  }
  return (
    <CatalogScreen title="Resultado indisponível" showBack editorial>
      <CatalogEmpty message="Este conteúdo não está disponível na cidade selecionada." />
    </CatalogScreen>
  );
}
