import { StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogScreen } from '@/components/catalog-screen';
import { PriceText } from '@/components/price-text';
import { OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { useBusinessNavigation } from '@/features/business/use-business-navigation';
import { useCatalogCity } from '@/features/location/catalog-city';
import { resolvePromotion } from '@/services/catalog/publication-details';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { CatalogQueryState } from '@/components/catalog-query-state';
import { addCards } from '@/services/catalog/remote-projections';
import { commercialImageSource } from '@/services/catalog/public-api';
import { tokens } from '@/theme';

import {
  PublicationLine,
  PublicationMedia,
  PublicationUnavailable,
  publicationDate,
} from './publication-ui';

export function PromotionDetailScreen({
  id,
  fromSearch = false,
}: {
  id: string;
  fromSearch?: boolean;
}) {
  const { city, catalog } = useCatalogCity();
  const navigation = useBusinessNavigation(city.id, fromSearch);
  const remote = usePublicCatalogQuery('get_promotion_v1', {
    p_city_id: city.id,
    p_promotion_id: id,
  });
  const linked = remote.data;
  const product = usePublicCatalogQuery(
    'get_product_listing_v1',
    {
      p_city_id: city.id,
      p_listing_id: linked?.listing_id ?? '',
    },
    linked?.listing_kind === 'product',
  );
  const serviceQuery = usePublicCatalogQuery(
    'get_service_listing_v1',
    {
      p_city_id: city.id,
      p_listing_id: linked?.listing_id ?? '',
    },
    linked?.listing_kind === 'service',
  );
  if ((remote.isFetching && !remote.data) || remote.isError)
    return (
      <CatalogScreen title="Promoção" showBack editorial>
        <CatalogQueryState query={remote} />
      </CatalogScreen>
    );
  if ((product.isFetching && !product.data) || product.isError)
    return (
      <CatalogScreen title="Promoção" showBack editorial>
        <CatalogQueryState query={product} />
      </CatalogScreen>
    );
  if ((serviceQuery.isFetching && !serviceQuery.data) || serviceQuery.isError)
    return (
      <CatalogScreen title="Promoção" showBack editorial>
        <CatalogQueryState query={serviceQuery} />
      </CatalogScreen>
    );
  const target = product.data ?? serviceQuery.data;
  const detail = resolvePromotion(
    linked && target ? addCards(catalog, [linked, target]) : catalog,
    id,
  );
  if (!detail) return <PublicationUnavailable title="Promoção indisponível" />;
  const { offer, business, related } = detail;
  const photo = offer.mediaId
    ? (commercialImageSource(offer.mediaId) ??
      OFFER_PHOTOS[offer.mediaId] ??
      PRODUCT_PHOTOS[offer.mediaId])
    : undefined;
  const service = related.kind === 'service' ? related.service : undefined;
  const relatedName = related.kind === 'product' ? related.listing.name : related.service.name;
  const priceMode = service?.priceMode;
  return (
    <CatalogScreen title={offer.title} subtitle={city.name + ' – ' + city.state} editorial showBack>
      <PublicationMedia source={photo} icon="ticket" />
      <View style={styles.summary}>
        {priceMode === 'quote' ? (
          <Text style={styles.owner}>Sob consulta</Text>
        ) : (
          <>
            {priceMode === 'from' && <Text style={styles.owner}>A partir de</Text>}
            <View style={styles.prices}>
              <PriceText priceInCents={offer.priceInCents} tone="offer" />
              <PriceText priceInCents={offer.previousPriceInCents} tone="previous" />
              <Text style={styles.discount}>-{offer.discountPercent}%</Text>
            </View>
          </>
        )}
        <Text style={styles.owner}>Até {publicationDate(offer.validUntil, city.timezone)}</Text>
      </View>
      <PublicationLine label="Anunciante" value={business.profile.name} />
      <PublicationLine
        label={related.kind === 'product' ? 'Produto anunciado' : 'Serviço anunciado'}
        value={relatedName}
      />
      <PublicationLine
        label="Início da promoção"
        value={offer.startsAt ? publicationDate(offer.startsAt, city.timezone) : undefined}
      />
      <PublicationLine label="Sobre a promoção" value={offer.description} />
      <PublicationLine label="Condições da promoção" value={offer.conditions} />
      <View style={styles.actions}>
        <CatalogAction
          label={related.kind === 'product' ? 'Ver anúncio do produto' : 'Ver serviço'}
          tone="neutral"
          onPress={() =>
            related.kind === 'product'
              ? navigation.product({ kind: 'anuncio', id: related.listing.id })
              : navigation.service(related.service.id)
          }
        />
        {related.kind === 'product' && related.product && (
          <CatalogAction
            label="Ver produto no catálogo"
            tone="neutral"
            onPress={() => {
              if (related.product) navigation.product({ kind: 'catalogo', id: related.product.id });
            }}
          />
        )}
        <CatalogAction
          label="Ver anunciante"
          tone="text"
          onPress={() => navigation.profile(business.profile.id)}
        />
      </View>
    </CatalogScreen>
  );
}
const styles = StyleSheet.create({
  summary: {
    gap: tokens.spacing.sm,
    padding: tokens.spacing.md,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.card,
  },
  prices: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: tokens.spacing.sm },
  owner: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  discount: { ...tokens.typography.emphasis, color: tokens.colors.accentText },
  actions: { gap: tokens.spacing.sm, alignItems: 'flex-start' },
});
