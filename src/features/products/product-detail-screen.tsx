import { useRouter, useSegments } from 'expo-router';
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
  const { catalog, city } = useCatalogCity();
  const entry = resolveProduct(catalog, destination);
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
              title={entry.quotes.length > 1 ? 'Comparação de preços' : 'Preço informado'}
            />
            {entry.quotes.length > 0 ? (
              <Text style={styles.copy}>
                {entry.quotes.length}{' '}
                {entry.quotes.length === 1
                  ? 'estabelecimento com preço atualizado'
                  : 'estabelecimentos com preço atualizado'}
              </Text>
            ) : (
              <CatalogEmpty message="Nenhum estabelecimento tem preço atualizado para este produto." />
            )}
            <View style={styles.ranking}>
              {entry.quotes.map((quote) => {
                const listing = entry.listings.find(({ id }) => id === quote.id);
                if (!listing) return null;
                const promo = listingPromotion(catalog, listing.id);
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
                        'Confirmado em ' + stamp.format(new Date(listing.priceConfirmedAt))
                      }
                      previousPriceInCents={promo?.previousPriceInCents}
                      promotionLabel={
                        promo
                          ? '-' +
                            promo.discountPercent +
                            '% · até ' +
                            date.format(new Date(promo.validUntil))
                          : undefined
                      }
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>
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
        </>
      ) : (
        <View style={styles.group}>
          <SectionTitle compact title={entry.advertiserName} />
          <ListingPrice listing={entry.listing} catalog={catalog} date={date} stamp={stamp} />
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
        Confirmado em {stamp.format(new Date(listing.priceConfirmedAt))}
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
