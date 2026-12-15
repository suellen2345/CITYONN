import { useLocalSearchParams, useRouter } from 'expo-router';

import { CatalogAction } from '@/components/catalog-action';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { AppIcon } from '@/components/app-icon';
import { CatalogPhoto } from '@/components/catalog-photo';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { OFFER_PHOTOS, SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import { useCatalogCity } from '@/features/location/catalog-city';
import { tokens } from '@/theme';

const TABS = ['Ofertas', 'Cupons'] as const;

export function OffersScreen() {
  const router = useRouter();
  const { aba } = useLocalSearchParams<{ aba?: string | string[] }>();
  const activeTab = aba === 'cupons' ? 'Cupons' : 'Ofertas';

  function setActiveTab(tab: (typeof TABS)[number]) {
    router.setParams({ aba: tab === 'Cupons' ? 'cupons' : 'ofertas' });
  }
  const { catalog } = useCatalogCity();
  const offers = catalog.promotionalOffers;

  return (
    <CatalogScreen title="Ofertas e Cupons">
      <View accessibilityRole="tablist" style={styles.tabs}>
        {TABS.map((tab) => {
          const selected = tab === activeTab;
          return (
            <Pressable
              key={tab}
              accessibilityRole="tab"
              aria-selected={selected}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, selected && styles.selectedTab]}
            >
              <Text style={[styles.tabLabel, selected && styles.selectedLabel]}>{tab}</Text>
            </Pressable>
          );
        })}
      </View>

      {activeTab === 'Ofertas' && (
        <>
          <View style={styles.banner}>
            <View style={styles.bannerCopy}>
              <Text accessibilityRole="header" style={styles.bannerTitle}>
                OFERTAS IMPERDÍVEIS
              </Text>
              <Text style={styles.bannerBadge}>Até 70% OFF</Text>
            </View>
            <CatalogPhoto source={SHOWCASE_PHOTOS.store} style={styles.bannerPhoto} />
          </View>
          <View style={styles.offers}>
            {offers.length > 0 ? (
              offers.map((offer) => (
                <OfferCard
                  key={offer.id}
                  title={offer.title}
                  priceInCents={offer.priceInCents}
                  discountPercent={offer.discountPercent}
                  photo={OFFER_PHOTOS[offer.id]}
                />
              ))
            ) : (
              <CatalogEmpty />
            )}
          </View>
        </>
      )}
      {activeTab === 'Ofertas' ? (
        <CouponCard onPress={() => setActiveTab('Cupons')} />
      ) : (
        <CatalogEmpty message="Nenhum cupom disponível no momento." />
      )}
    </CatalogScreen>
  );
}

function CouponCard({ onPress }: { onPress: () => void }) {
  return (
    <View style={styles.couponCard}>
      <View aria-hidden style={styles.ticket}>
        <AppIcon name="percent" color={tokens.colors.background} />
      </View>
      <View style={styles.couponCopy}>
        <SectionTitle title="Cupons de Desconto" />
        <Text style={styles.couponDescription}>Use cupons e economize ainda mais!</Text>
        <CatalogAction label="Ver cupons" tone="yellow" onPress={onPress} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: tokens.spacing.sm },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: tokens.sizes.touchTarget,
    padding: tokens.spacing.sm,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.surface,
  },
  selectedTab: { backgroundColor: tokens.colors.brand, backgroundImage: tokens.gradients.brand },
  tabLabel: { ...tokens.typography.body, color: tokens.colors.textMuted },
  selectedLabel: { ...tokens.typography.emphasis, color: tokens.colors.text },
  banner: {
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    alignItems: 'center',
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.brand,
    backgroundImage: tokens.gradients.brand,
    padding: tokens.spacing.lg,
  },
  bannerCopy: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.sm },
  bannerTitle: { ...tokens.typography.heading, fontWeight: '800', color: tokens.colors.text },
  bannerBadge: {
    ...tokens.typography.emphasis,
    color: tokens.colors.text,
    backgroundColor: tokens.colors.background,
    borderRadius: tokens.radii.pill,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
  },
  bannerPhoto: {
    width: tokens.sizes.offerTile,
    height: tokens.sizes.offerTile,
    borderRadius: tokens.radii.card,
  },
  offers: { gap: tokens.spacing.sm },
  couponCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    padding: tokens.spacing.lg,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.surface,
  },
  ticket: {
    justifyContent: 'center',
    alignItems: 'center',
    width: tokens.sizes.touchTarget,
    height: tokens.sizes.touchTarget,
    backgroundColor: tokens.colors.coupon,
    borderRadius: tokens.spacing.sm,
    transform: [{ rotate: '-12deg' }],
  },
  couponCopy: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.sm },
  couponDescription: { ...tokens.typography.body, color: tokens.colors.textMuted },
});
