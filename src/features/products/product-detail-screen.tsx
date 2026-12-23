import { useRouter, useSegments } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogPhoto } from '@/components/catalog-photo';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { PriceRow } from '@/components/price-row';
import { PriceText } from '@/components/price-text';
import { SectionTitle } from '@/components/section-title';
import { useCatalogCity } from '@/features/location/catalog-city';
import { publicDetailPath } from '@/features/navigation/public-tabs';
import {
  listingPromotion,
  resolveProduct,
  type ProductDestination,
} from '@/services/catalog/product-discovery';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { CatalogQueryState } from '@/components/catalog-query-state';
import { addCards, projectIdentity } from '@/services/catalog/remote-projections';
import { tokens } from '@/theme';

import { productAttributes, productMedia } from './product-card';

export function ProductDetailScreen({
  destination,
  fromSearch = false,
}: {
  destination: ProductDestination;
  fromSearch?: boolean;
}) {
  const router = useRouter();
  const segments = useSegments();
  const { catalog: base, city } = useCatalogCity();
  const [comparisonCursor, setComparisonCursor] = useState<string>();
  const [listingCursor, setListingCursor] = useState<string>();
  const listing = usePublicCatalogQuery(
    'get_product_listing_v1',
    {
      p_city_id: city.id,
      p_listing_id: destination.id,
    },
    destination.kind === 'anuncio',
  );
  const params = { p_city_id: city.id, p_catalog_product_id: destination.id };
  const product = usePublicCatalogQuery(
    'get_catalog_product_v1',
    { ...params, p_cursor: listingCursor },
    destination.kind === 'catalogo',
  );
  const comparison = usePublicCatalogQuery(
    'get_price_comparison_v1',
    { ...params, p_cursor: comparisonCursor },
    destination.kind === 'catalogo',
  );
  const catalog = listing.data
    ? addCards(base, [listing.data])
    : product.data
      ? addCards(base, product.data.items)
      : base;
  const priceComparison = comparison.data;
  const entry =
    product.data && priceComparison
      ? {
          kind: 'catalogo' as const,
          id: destination.id,
          product: projectIdentity(product.data.product),
          listings: catalog.listings,
          quotes: priceComparison.items.map((item) => ({
            id: item.listing_id,
            establishmentId: item.advertiser.id,
            storeName: item.advertiser.name,
            priceInCents: item.effective_price_cents,
            isLowest: item.is_lowest,
            tied:
              item.is_lowest && priceComparison.items.filter((other) => other.is_lowest).length > 1,
          })),
        }
      : resolveProduct(catalog, destination);
  const stamp = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: city.timezone });
  const date = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: city.timezone,
  });
  const openProfile = (id: string) =>
    fromSearch
      ? router.push({
          pathname: '/resultado-da-busca',
          params: { kind: 'perfil', id, cityId: city.id },
        })
      : router.push({
          pathname: publicDetailPath(segments, 'estabelecimentos/[id]'),
          params: { id },
        });
  if ((listing.isFetching && !listing.data) || listing.isError)
    return (
      <CatalogScreen title="Produto" showBack editorial>
        <CatalogQueryState query={listing} />
      </CatalogScreen>
    );
  if ((product.isFetching && !product.data) || product.isError)
    return (
      <CatalogScreen title="Produto" showBack editorial>
        <CatalogQueryState query={product} />
      </CatalogScreen>
    );
  if ((comparison.isFetching && !comparison.data) || comparison.isError)
    return (
      <CatalogScreen title="Comparação de preços" showBack editorial>
        <CatalogQueryState query={comparison} />
      </CatalogScreen>
    );
  if (!entry)
    return (
      <CatalogScreen title="Produto indisponível" showBack editorial>
        <CatalogEmpty message="Este produto ou anúncio não está disponível na cidade selecionada." />
      </CatalogScreen>
    );
  const item = entry.kind === 'catalogo' ? entry.product : entry.listing;
  const photo = productMedia(entry);
  const identity = entry.kind === 'catalogo' ? entry.product : entry.listing.identity;
  return (
    <CatalogScreen title={item.name} subtitle={city.name + ' – ' + city.state} showBack editorial>
      <CatalogPhoto
        source={photo}
        fallbackIcon="basket"
        resizeMode="contain"
        style={photo ? styles.hero : styles.placeholder}
      />
      <View style={styles.group}>
        <Text style={styles.copy}>{productAttributes(identity)}</Text>
        {!!item.description && <Text style={styles.copy}>{item.description}</Text>}
      </View>
      {entry.kind === 'catalogo' ? (
        <>
          <View style={styles.group}>
            <SectionTitle
              compact
              title={
                (priceComparison?.comparison_valid ?? entry.quotes.length > 1)
                  ? 'Comparação de preços'
                  : 'Preço informado'
              }
            />
            {entry.quotes.length > 0 ? (
              <Text style={styles.copy}>
                {priceComparison?.establishment_count ?? entry.quotes.length}{' '}
                {(priceComparison?.establishment_count ?? entry.quotes.length) === 1
                  ? 'estabelecimento com preço atualizado'
                  : 'estabelecimentos com preço atualizado'}
              </Text>
            ) : (
              <CatalogEmpty message="Nenhum estabelecimento tem preço atualizado para este produto." />
            )}
            <View style={styles.ranking}>
              {entry.quotes.map((quote) => {
                const listing = entry.listings.find(({ id }) => id === quote.id);
                const remoteQuote = priceComparison?.items.find(
                  (item) => item.listing_id === quote.id,
                );
                const confirmedAt = remoteQuote?.price_confirmed_at ?? listing?.priceConfirmedAt;
                const promo = listing && listingPromotion(catalog, listing.id);
                return (
                  <Pressable
                    key={quote.id}
                    accessibilityRole="link"
                    style={({ pressed }) => [styles.quote, pressed && styles.pressed]}
                    onPress={() => openProfile(quote.establishmentId)}
                  >
                    <PriceRow
                      grouped
                      establishmentName={quote.storeName}
                      priceInCents={quote.priceInCents}
                      isLowest={quote.isLowest}
                      tied={quote.tied}
                      confirmedLabel={
                        confirmedAt
                          ? 'Confirmado em ' + stamp.format(new Date(confirmedAt))
                          : undefined
                      }
                      previousPriceInCents={
                        promo?.previousPriceInCents ??
                        (remoteQuote?.promotion_id ? remoteQuote.normal_price_cents : undefined)
                      }
                      promotionLabel={
                        promo
                          ? '-' +
                            promo.discountPercent +
                            '% · até ' +
                            date.format(new Date(promo.validUntil))
                          : remoteQuote?.promotion_ends_at
                            ? 'Até ' + date.format(new Date(remoteQuote.promotion_ends_at))
                            : undefined
                      }
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>
          {!!comparisonCursor && (
            <CatalogAction
              label="Primeira página da comparação"
              tone="text"
              onPress={() => setComparisonCursor(undefined)}
            />
          )}
          {!!priceComparison?.page_info.next_cursor && (
            <CatalogAction
              label="Próxima página da comparação"
              tone="neutral"
              onPress={() =>
                setComparisonCursor(priceComparison.page_info.next_cursor ?? undefined)
              }
            />
          )}
          {entry.listings.some(({ stale }) => stale) && (
            <View style={styles.group}>
              <SectionTitle compact title="Anúncios com preço desatualizado" />
              {entry.listings
                .filter(({ stale }) => stale)
                .map((listing) => {
                  const name = catalog.establishments.find(
                    ({ id }) => id === listing.establishmentId,
                  )?.name;
                  return (
                    <CatalogAction
                      key={listing.id}
                      label={name ?? 'Ver estabelecimento'}
                      tone="neutral"
                      onPress={() => openProfile(listing.establishmentId)}
                    />
                  );
                })}
            </View>
          )}
          {!!listingCursor && (
            <CatalogAction
              label="Primeira página de anúncios"
              tone="text"
              onPress={() => setListingCursor(undefined)}
            />
          )}
          {!!product.data?.page_info.next_cursor && (
            <CatalogAction
              label="Próxima página de anúncios"
              tone="neutral"
              onPress={() => setListingCursor(product.data?.page_info.next_cursor ?? undefined)}
            />
          )}
        </>
      ) : (
        <View style={styles.group}>
          <SectionTitle compact title={entry.advertiserName} />
          <ListingPrice listing={entry.listing} catalog={catalog} date={date} stamp={stamp} />
          {!!listing.data?.catalog_product_id && (
            <CatalogAction
              label="Ver produto no catálogo"
              tone="text"
              onPress={() => {
                const linked = listing.data?.catalog_product_id;
                if (!linked) return;
                if (fromSearch)
                  router.push({
                    pathname: '/resultado-da-busca',
                    params: { kind: 'catalogo', id: linked, cityId: city.id },
                  });
                else
                  router.push({
                    pathname: publicDetailPath(segments, 'produtos/[kind]/[id]'),
                    params: { kind: 'catalogo', id: linked },
                  });
              }}
            />
          )}
          <CatalogAction
            label="Ver anunciante"
            tone="neutral"
            style={styles.inline}
            onPress={() => openProfile(entry.listing.establishmentId)}
          />
        </View>
      )}
      <Text style={styles.copy}>
        Preços informados pelos anunciantes. Confirme o valor e a disponibilidade no
        estabelecimento.
      </Text>
    </CatalogScreen>
  );
}

function ListingPrice({
  listing,
  catalog,
  date,
  stamp,
}: {
  listing: import('@/services/catalog/product-discovery').PublicListing;
  catalog: import('@/services/catalog/catalog-source').CityCatalog;
  date: Intl.DateTimeFormat;
  stamp: Intl.DateTimeFormat;
}) {
  const promo = listingPromotion(catalog, listing.id);
  return (
    <>
      {listing.stale && (
        <Text style={styles.warning}>Preço desatualizado. Confirme com o anunciante.</Text>
      )}
      <View style={styles.prices}>
        {!!promo && <PriceText priceInCents={promo.previousPriceInCents} tone="previous" />}
        <PriceText
          priceInCents={listing.effectivePriceInCents}
          tone={promo && !listing.stale ? 'offer' : 'default'}
        />
      </View>
      {promo && (
        <Text style={styles.copy}>
          -{promo.discountPercent}% · Até {date.format(new Date(promo.validUntil))}
        </Text>
      )}
      <Text style={styles.copy}>
        {listing.priceConfirmedAt
          ? 'Confirmado em ' + stamp.format(new Date(listing.priceConfirmedAt))
          : 'Data de confirmação indisponível'}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    width: tokens.sizes.bottomBar,
    height: tokens.sizes.bottomBar,
    borderRadius: tokens.radii.button,
  },
  hero: {
    width: '100%',
    height: tokens.sizes.offerTile * 2,
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.card,
  },
  group: { gap: tokens.spacing.sm },
  copy: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
  warning: { ...tokens.typography.emphasis, color: tokens.colors.attention },
  ranking: {
    overflow: 'hidden',
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.surface,
    gap: 1,
  },
  pressed: { opacity: tokens.interaction.pressedOpacity },
  quote: {
    borderRadius: tokens.radii.card,
    overflow: 'hidden',
    backgroundColor: tokens.colors.surface,
  },
  prices: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: tokens.spacing.sm },
  inline: { alignSelf: 'flex-start' },
});
