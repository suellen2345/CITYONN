import { useSegments, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { AppIcon } from '@/components/app-icon';
import { CatalogPhoto } from '@/components/catalog-photo';
import { OfferCard } from '@/components/offer-card';
import { PriceRow } from '@/components/price-row';
import { SearchField } from '@/components/search-field';
import { SectionTitle } from '@/components/section-title';
import { OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { useCatalogCity } from '@/features/location/catalog-city';
import { publicDetailPath } from '@/features/navigation/public-tabs';
import { tokens } from '@/theme';

import { comparePrices } from './compare-prices';

export function PriceComparisonScreen() {
  const router = useRouter();
  const segments = useSegments();
  const { catalog } = useCatalogCity();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | undefined>(catalog.products.at(0)?.id);
  const [comparedId, setComparedId] = useState<string | undefined>(selectedId);
  const [expanded, setExpanded] = useState(false);
  const product = catalog.products.find(({ id }) => id === selectedId);
  const comparedProduct = catalog.products.find(({ id }) => id === comparedId);
  const matchingProducts = catalog.products.filter(({ name }) =>
    name.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')),
  );
  const productPhoto = product && PRODUCT_PHOTOS[product.id];
  const prices = comparedProduct ? comparePrices(catalog, comparedProduct) : [];
  const visiblePrices = expanded ? prices : prices.slice(0, 2);
  const highlights = catalog.priceHighlights;

  return (
    <CatalogScreen title="Comparação de Preço" showBack editorial>
      <View style={styles.banner}>
        <AppIcon name="chart" size={24} color={tokens.colors.primary} />
        <Text accessibilityRole="header" style={styles.bannerTitle}>
          Compare e economize de verdade!
        </Text>
      </View>

      <SearchField
        accessibilityLabel="Digite o produto"
        placeholder="Digite o produto..."
        value={query}
        onChangeText={(value) => {
          setQuery(value);
          setSelectedId(undefined);
          setComparedId(undefined);
          setExpanded(false);
        }}
      />

      {!product &&
        (matchingProducts.length ? (
          matchingProducts.map((entry) => (
            <CatalogAction
              key={entry.id}
              label={entry.name}
              tone="neutral"
              onPress={() => {
                setSelectedId(entry.id);
                setQuery(entry.name);
              }}
            />
          ))
        ) : (
          <CatalogEmpty message="Nenhum produto encontrado." />
        ))}

      {product && (
        <View style={styles.product}>
          {productPhoto && <CatalogPhoto source={productPhoto} style={styles.productImage} />}
          <Text style={styles.productName}>{product.name}</Text>
          <CatalogAction
            label="Comparar"
            onPress={() => {
              setComparedId(product.id);
              setExpanded(false);
            }}
          />
        </View>
      )}

      {prices.length > 0 ? (
        <View style={styles.quotes}>
          {visiblePrices.map((price, index) => {
            const listing = catalog.listings.find(({ id }) => id === price.id);
            if (!listing) return null;
            return (
              <Pressable
                key={price.id}
                accessibilityRole="link"
                style={index > 0 && styles.quoteDivider}
                onPress={() =>
                  router.navigate({
                    pathname: publicDetailPath(segments, 'estabelecimentos/[id]'),
                    params: { id: listing.establishmentId },
                  })
                }
              >
                <PriceRow
                  establishmentName={price.storeName}
                  priceInCents={price.priceInCents}
                  isLowest={price.isLowest}
                  tied={price.tied}
                  confirmedLabel={new Intl.DateTimeFormat('pt-BR', {
                    timeZone: catalog.city.timezone,
                  }).format(new Date(listing.priceConfirmedAt))}
                  grouped
                />
              </Pressable>
            );
          })}
          {prices.length > 2 && (
            <CatalogAction
              label={expanded ? 'Mostrar menos lojas' : 'Ver todas as lojas'}
              tone="text"
              style={styles.quotesAction}
              onPress={() => setExpanded(!expanded)}
            />
          )}
        </View>
      ) : comparedProduct ? (
        <CatalogEmpty message="Nenhuma cotação para este produto." />
      ) : null}

      {highlights.length > 0 && (
        <View style={styles.highlights}>
          <SectionTitle title="Compra nesse preço" compact />
          <View style={styles.highlightGrid}>
            {highlights.map((offer) => (
              <View key={offer.id} style={styles.highlightTile}>
                <OfferCard
                  title={offer.title}
                  priceInCents={offer.priceInCents}
                  discountPercent={offer.discountPercent}
                  variant="tile"
                  photo={offer.mediaId ? OFFER_PHOTOS[offer.mediaId] : undefined}
                />
              </View>
            ))}
          </View>
        </View>
      )}
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    padding: tokens.spacing.lg,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  bannerTitle: { ...tokens.typography.emphasis, flex: 1, color: tokens.colors.textPrimary },
  product: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    padding: tokens.spacing.cardPadding,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.surface,
  },
  productImage: {
    width: tokens.sizes.bottomBar,
    height: tokens.sizes.bottomBar,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.button,
    backgroundColor: tokens.colors.elevated,
  },
  productName: { ...tokens.typography.emphasis, flex: 1, color: tokens.colors.textPrimary },
  quotes: {
    backgroundColor: tokens.colors.surface,
    borderColor: tokens.colors.border,
    borderWidth: 1,
    borderRadius: tokens.radii.card,
    overflow: 'hidden',
  },
  quoteDivider: { borderTopWidth: 1, borderTopColor: tokens.colors.border },
  quotesAction: { borderTopWidth: 1, borderTopColor: tokens.colors.border, borderRadius: 0 },
  highlights: { gap: tokens.spacing.sm },
  highlightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  highlightTile: { flex: 1, flexBasis: tokens.sizes.offerTile },
});
