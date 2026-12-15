import { useLocalSearchParams, useRouter } from 'expo-router';

import { CatalogAction } from '@/components/catalog-action';
import { StyleSheet, Text, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { AppIcon } from '@/components/app-icon';
import { CatalogPhoto } from '@/components/catalog-photo';
import { OfferCard } from '@/components/offer-card';
import { VisualSelector } from '@/components/visual-selector';
import { SectionTitle } from '@/components/section-title';
import { OFFER_PHOTOS, SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import { useCatalogCity } from '@/features/location/catalog-city';
import { tokens } from '@/theme';

const TABS = ['Ofertas', 'Cupons'] as const;

export function OffersScreen() {
  const router = useRouter();
  const { aba } = useLocalSearchParams<{ aba?: string | string[] }>();
  const activeTab = aba === 'cupons' ? 'Cupons' : 'Ofertas';

  function setActiveTab(tab: string) {
    router.setParams({ aba: tab === 'Cupons' ? 'cupons' : 'ofertas' });
  }
  const { catalog } = useCatalogCity();
  const offers = catalog.promotionalOffers;

  return (
    <CatalogScreen title="Ofertas e Cupons" editorial>
      <VisualSelector
        options={TABS}
        label="Ofertas e Cupons"
        variant="tabs"
        selection={activeTab}
        onSelect={setActiveTab}
      />

      {activeTab === 'Ofertas' && (
        <>
          <View style={styles.banner}>
            <View style={styles.bannerCopy}>
              <Text accessibilityRole="header" style={styles.bannerTitle}>
                OFERTAS IMPERDÍVEIS<Text aria-hidden> -</Text>
              </Text>
              <Text style={styles.bannerTitle}>Até 70% OFF</Text>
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
        <AppIcon name="percent" color={tokens.colors.warning} />
      </View>
      <View style={styles.couponCopy}>
        <SectionTitle title="Cupons de Desconto" compact />
        <Text style={styles.couponDescription}>Use cupons e economize ainda mais!</Text>
      </View>
      <CatalogAction
        label="Ver cupons"
        tone="neutral"
        style={styles.couponAction}
        onPress={onPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    alignItems: 'center',
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.surface,
    backgroundImage: tokens.gradients.editorialBanner,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    padding: tokens.spacing.lg,
  },
  bannerCopy: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.xs },
  bannerTitle: {
    ...tokens.typography.heading,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: tokens.colors.textPrimary,
  },
  bannerPhoto: {
    width: tokens.sizes.offerTile,
    height: tokens.sizes.offerTile,
    borderRadius: tokens.radii.card,
  },
  offers: { gap: tokens.spacing.sm },
  couponCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 1,
    borderColor: tokens.colors.border,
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
    backgroundColor: tokens.colors.surfaceElevated,
    borderRadius: tokens.radii.button,
  },
  couponCopy: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.sm },
  couponAction: { width: '100%', backgroundColor: tokens.colors.surfaceElevated },
  couponDescription: { ...tokens.typography.body, color: tokens.colors.textMuted },
});
