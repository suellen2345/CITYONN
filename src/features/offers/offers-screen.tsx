import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { useLaunchCatalog } from '@/hooks/use-launch-catalog';
import { tokens } from '@/theme';

const TABS = ['Ofertas', 'Cupons'] as const;
const OFFER_SYMBOLS: Record<string, string> = { 'large-pizza': '◔', burger: '☰', 'smart-tv': '▣' };

export function OffersScreen() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('Ofertas');
  const catalog = useLaunchCatalog();
  const offers = catalog?.promotionalOffers ?? [];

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
            <Text aria-hidden style={styles.bannerIcon}>
              %
            </Text>
          </View>
          <View style={styles.offers}>
            {offers.length > 0 ? (
              offers.map((offer) => (
                <OfferCard
                  key={offer.id}
                  title={offer.title}
                  priceInCents={offer.priceInCents}
                  discountPercent={offer.discountPercent}
                  icon={<Text style={styles.offerIcon}>{OFFER_SYMBOLS[offer.id] ?? '◇'}</Text>}
                />
              ))
            ) : (
              <CatalogEmpty loading={catalog === undefined} />
            )}
          </View>
        </>
      )}
      <CouponCard />
    </CatalogScreen>
  );
}

function CouponCard() {
  return (
    <View style={styles.couponCard}>
      <View aria-hidden style={styles.ticket}>
        <Text aria-hidden style={styles.ticketIcon}>
          %
        </Text>
      </View>
      <View style={styles.couponCopy}>
        <SectionTitle title="Cupons de Desconto" />
        <Text style={styles.couponDescription}>Use cupons e economize ainda mais!</Text>
        <Text style={styles.couponLabel}>Ver cupons →</Text>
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
  bannerIcon: { ...tokens.typography.display, color: tokens.colors.text },
  offers: { gap: tokens.spacing.sm },
  offerIcon: { ...tokens.typography.heading, color: tokens.colors.text },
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
  ticketIcon: { ...tokens.typography.heading, color: tokens.colors.background },
  couponCopy: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.sm },
  couponDescription: { ...tokens.typography.body, color: tokens.colors.textMuted },
  couponLabel: {
    ...tokens.typography.emphasis,
    color: tokens.colors.background,
    backgroundColor: tokens.colors.coupon,
    borderRadius: tokens.radii.pill,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
  },
});
