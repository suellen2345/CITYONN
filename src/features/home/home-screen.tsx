import { useRouter } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/brand-logo';
import { CategoryGrid } from '@/components/category-grid';
import { OfferCard } from '@/components/offer-card';
import { ScreenHeader } from '@/components/screen-header';
import { SectionTitle } from '@/components/section-title';
import { useLaunchCatalogData } from '@/hooks/use-launch-catalog';
import { tokens } from '@/theme';

const CATEGORY_SYMBOLS: Record<string, string> = {
  trending: '✦',
  supermarkets: '▤',
  stores: '▣',
  services: '⚒︎',
  pharmacies: '✚',
  restaurants: '≋',
  'pet-shops': '♧',
  construction: '▦',
  fashion: '◇',
  electronics: '▯',
  furniture: '▰',
  beauty: '✦',
  events: '✧',
};

const OFFER_SYMBOLS: Record<string, string> = {
  'daily-pizza': '◔',
  'daily-burger': '☰',
  'daily-soda': '▯',
};

const SEARCH_LABEL = 'O que você deseja procurar?';
const TRENDING_TILE = { id: 'trending', name: 'Em Alta' };

function searchKey(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '');
}

export function HomeScreen() {
  const router = useRouter();
  const focused = useIsFocused();
  const [query, setQuery] = useState('');
  const data = useLaunchCatalogData();
  const loading = data === undefined;

  const catalog = data?.catalog;
  const cityLabel = data && `${data.city.name} - ${data.city.state}`;
  const term = searchKey(query);
  const offers =
    catalog?.dailyOffers.filter((offer) => searchKey(offer.title).includes(term)) ?? [];

  function openCategory(id: string) {
    if (id === TRENDING_TILE.id) {
      router.navigate('/em-alta');
      return;
    }

    const page = catalog?.categoryPages.find(({ category }) => category.id === id);
    if (!page) return;

    if (page.slug === 'beleza') {
      router.navigate('/beleza');
    } else {
      router.navigate({ pathname: '/categorias/[slug]', params: { slug: page.slug } });
    }
  }

  return (
    <SafeAreaView
      aria-hidden={!focused}
      importantForAccessibility={focused ? 'auto' : 'no-hide-descendants'}
      edges={['top', 'left', 'right']}
      style={styles.screen}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <ScreenHeader
          title={<BrandLogo />}
          subtitle={cityLabel ?? undefined}
          style={styles.header}
          accessory={
            <View style={styles.avatar} accessibilityLabel="Visitante" accessible>
              <Text style={styles.actionLabel}>V</Text>
            </View>
          }
        />

        <View style={styles.accountActions}>
          <View style={[styles.accountAction, styles.signIn]}>
            <Text style={styles.actionLabel}>Entrar</Text>
          </View>
          <View style={styles.accountAction}>
            <Text style={styles.actionLabel}>Cadastrar-se</Text>
          </View>
        </View>

        <View style={styles.banner}>
          <View style={styles.bannerCopy}>
            <Text accessibilityRole="header" style={styles.bannerTitle}>
              Compare preços e economize!
            </Text>
            <Text style={styles.bannerSubtitle}>Encontre o menor preço perto de você.</Text>
          </View>
          <View style={styles.percentBadge} aria-hidden>
            <Text style={styles.percent}>%</Text>
          </View>
        </View>

        <View style={styles.search}>
          <Text aria-hidden style={styles.searchIcon}>
            ⌕
          </Text>
          <TextInput
            accessibilityLabel={SEARCH_LABEL}
            accessibilityRole="searchbox"
            autoCapitalize="none"
            autoCorrect={false}
            inputMode="search"
            returnKeyType="search"
            placeholder={SEARCH_LABEL}
            placeholderTextColor={tokens.colors.surface}
            value={query}
            onChangeText={setQuery}
            style={styles.searchInput}
          />
        </View>

        {catalog && (
          <View style={styles.section}>
            <SectionTitle title="Categorias" />
            <CategoryGrid
              categories={[TRENDING_TILE, ...catalog.categories]}
              featuredId={TRENDING_TILE.id}
              onCategoryPress={({ id }) => openCategory(id)}
              renderIcon={(category) => (
                <Text aria-hidden style={styles.categoryIcon}>
                  {CATEGORY_SYMBOLS[category.id] ?? '◇'}
                </Text>
              )}
            />
          </View>
        )}

        <View style={styles.section}>
          <SectionTitle title="Ofertas do Dia" />
          {loading ? (
            <ActivityIndicator
              accessibilityLabel="Carregando ofertas"
              color={tokens.colors.brandHighlight}
            />
          ) : offers.length > 0 ? (
            <View style={styles.offers}>
              {offers.map((offer) => (
                <View key={offer.id} style={styles.offer}>
                  <OfferCard
                    title={offer.title}
                    priceInCents={offer.priceInCents}
                    variant="tile"
                    icon={<Text style={styles.offerIcon}>{OFFER_SYMBOLS[offer.id] ?? '◇'}</Text>}
                  />
                </View>
              ))}
            </View>
          ) : (
            <Text accessibilityLiveRegion="polite" style={styles.empty}>
              Nenhuma oferta no momento.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.background },
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: tokens.sizes.contentWidth,
    paddingHorizontal: tokens.spacing.lg,
    paddingBottom: tokens.spacing.xl,
    gap: tokens.spacing.md,
  },
  header: { paddingHorizontal: 0, paddingBottom: 0 },
  avatar: {
    width: tokens.sizes.touchTarget,
    height: tokens.sizes.touchTarget,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens.colors.textMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountActions: { flexDirection: 'row', gap: tokens.spacing.sm },
  accountAction: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.spacing.sm,
    minHeight: tokens.sizes.touchTarget,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.surface,
  },
  signIn: { backgroundColor: tokens.colors.brand, backgroundImage: tokens.gradients.brand },
  actionLabel: { ...tokens.typography.emphasis, color: tokens.colors.text, textAlign: 'center' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    padding: tokens.spacing.lg,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.brand,
    backgroundImage: tokens.gradients.brand,
  },
  bannerCopy: { flex: 1, gap: tokens.spacing.xs },
  bannerTitle: { ...tokens.typography.heading, color: tokens.colors.text },
  bannerSubtitle: { ...tokens.typography.body, color: tokens.colors.text },
  percentBadge: {
    width: tokens.sizes.brandMarkLarge,
    height: tokens.sizes.brandMarkLarge,
    borderRadius: tokens.radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens.colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percent: { ...tokens.typography.display, color: tokens.colors.text },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.md,
    backgroundColor: tokens.colors.text,
    borderRadius: tokens.radii.pill,
  },
  searchIcon: { ...tokens.typography.heading, color: tokens.colors.background },
  searchInput: {
    ...tokens.typography.body,
    flex: 1,
    minHeight: tokens.sizes.touchTarget,
    color: tokens.colors.background,
  },
  section: { gap: tokens.spacing.sm },
  categoryIcon: { ...tokens.typography.heading, color: tokens.colors.brandHighlight },
  offers: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  offer: { flex: 1, flexBasis: tokens.sizes.offerTile },
  offerIcon: { ...tokens.typography.heading, color: tokens.colors.text },
  empty: { ...tokens.typography.body, color: tokens.colors.textMuted },
});
