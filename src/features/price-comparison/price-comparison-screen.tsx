import { StyleSheet, Text, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { CatalogPhoto } from '@/components/catalog-photo';
import { OfferCard } from '@/components/offer-card';
import { PriceRow } from '@/components/price-row';
import { SectionTitle } from '@/components/section-title';
import { OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { useLaunchCatalog } from '@/hooks/use-launch-catalog';
import { tokens } from '@/theme';

import { comparePrices } from './compare-prices';

export function PriceComparisonScreen() {
  const catalog = useLaunchCatalog();
  const product = catalog?.products[0];
  const productPhoto = product && PRODUCT_PHOTOS[product.id];
  const prices = catalog && product ? comparePrices(catalog, product) : [];
  const highlights = catalog?.priceHighlights ?? [];

  return (
    <CatalogScreen title="Comparação de Preço">
      <View style={styles.banner}>
        <Text accessibilityRole="header" style={styles.bannerTitle}>
          Compare e economize de verdade!
        </Text>
        <Text aria-hidden style={styles.chart}>
          ▂▅▇
        </Text>
      </View>

      <View style={styles.search}>
        <Text aria-hidden style={styles.searchIcon}>
          ⌕
        </Text>
        <Text style={styles.searchLabel}>Digite o produto...</Text>
      </View>

      {product && (
        <View style={styles.product}>
          {productPhoto && <CatalogPhoto source={productPhoto} style={styles.productImage} />}
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.action}>Comparar</Text>
        </View>
      )}

      {prices.length > 0 ? (
        <View style={styles.quotes}>
          {prices.map((price, index) => (
            <PriceRow
              key={price.id}
              establishmentName={price.storeName}
              priceInCents={price.priceInCents}
              isLowest={index === 0}
            />
          ))}
          <Text style={[styles.action, styles.allStores]}>Ver todas as lojas →</Text>
        </View>
      ) : (
        <CatalogEmpty loading={catalog === undefined} />
      )}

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
  chart: { ...tokens.typography.heading, color: tokens.colors.text },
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
  searchIcon: { ...tokens.typography.heading, color: tokens.colors.background },
  searchLabel: { ...tokens.typography.body, flex: 1, color: tokens.colors.surface },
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
  action: {
    ...tokens.typography.emphasis,
    color: tokens.colors.text,
    backgroundColor: tokens.colors.comparison,
    borderRadius: tokens.radii.pill,
    textAlign: 'center',
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
  },
  allStores: { paddingVertical: tokens.spacing.md },
  quotes: { gap: tokens.spacing.sm },
  highlights: { gap: tokens.spacing.sm },
  highlightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  highlightTile: { flex: 1, flexBasis: tokens.sizes.offerTile },
});
