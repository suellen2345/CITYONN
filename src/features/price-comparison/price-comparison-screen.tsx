import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { AppIcon } from '@/components/app-icon';
import { CatalogPhoto } from '@/components/catalog-photo';
import { OfferCard } from '@/components/offer-card';
import { PriceRow } from '@/components/price-row';
import { SectionTitle } from '@/components/section-title';
import { OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { useCatalogCity } from '@/features/location/catalog-city';
import { tokens } from '@/theme';

import { comparePrices } from './compare-prices';

export function PriceComparisonScreen() {
  const router = useRouter();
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
    <CatalogScreen title="Comparação de Preço">
      <View style={styles.banner}>
        <Text accessibilityRole="header" style={styles.bannerTitle}>
          Compare e economize de verdade!
        </Text>
        <AppIcon name="chart" size={32} color={tokens.colors.text} />
      </View>

      <View style={styles.search}>
        <AppIcon name="search" size={20} color={tokens.colors.background} />
        <TextInput
          accessibilityLabel="Digite o produto"
          accessibilityRole="searchbox"
          placeholder="Digite o produto..."
          placeholderTextColor={tokens.colors.surface}
          style={styles.searchInput}
          value={query}
          onChangeText={(value) => {
            setQuery(value);
            setSelectedId(undefined);
            setComparedId(undefined);
            setExpanded(false);
          }}
        />
      </View>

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
            tone="blue"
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
                onPress={() =>
                  router.push({
                    pathname: '/estabelecimentos/[id]',
                    params: { id: listing.establishmentId },
                  })
                }
              >
                <PriceRow
                  establishmentName={price.storeName}
                  priceInCents={price.priceInCents}
                  isLowest={index === 0}
                />
              </Pressable>
            );
          })}
          {prices.length > 2 && (
            <CatalogAction
              label={expanded ? 'Mostrar menos lojas' : 'Ver todas as lojas'}
              tone="blue"
              onPress={() => setExpanded(!expanded)}
            />
          )}
        </View>
      ) : comparedProduct ? (
        <CatalogEmpty message="Nenhuma cotação para este produto." />
      ) : null}

      {highlights.length > 0 && (
        <View style={styles.highlights}>
          <SectionTitle title="Compra nesse preço" />
          <View style={styles.highlightGrid}>
            {highlights.map((offer) => (
              <View key={offer.id} style={styles.highlightTile}>
                <OfferCard
                  title={offer.title}
                  priceInCents={offer.priceInCents}
                  discountPercent={offer.discountPercent}
                  variant="tile"
                  photo={OFFER_PHOTOS[offer.id]}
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
    backgroundColor: tokens.colors.brand,
    backgroundImage: tokens.gradients.brand,
  },
  bannerTitle: { ...tokens.typography.heading, flex: 1, color: tokens.colors.text },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tokens.sizes.touchTarget,
    gap: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.text,
  },
  searchInput: {
    ...tokens.typography.body,
    flex: 1,
    color: tokens.colors.background,
    minHeight: tokens.sizes.touchTarget,
  },
  product: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    padding: tokens.spacing.md,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.surface,
  },
  productImage: {
    width: tokens.sizes.touchTarget,
    height: tokens.sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.spacing.sm,
    backgroundColor: tokens.colors.background,
    backgroundImage: tokens.gradients.media,
  },
  productName: { ...tokens.typography.emphasis, flexGrow: 1, color: tokens.colors.text },
  quotes: { gap: tokens.spacing.sm },
  highlights: { gap: tokens.spacing.sm },
  highlightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  highlightTile: { flex: 1, flexBasis: tokens.sizes.offerTile },
});
