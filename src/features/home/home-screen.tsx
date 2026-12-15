import { Link, useRouter } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/brand-logo';
import { AppIcon, categoryIconName } from '@/components/app-icon';
import { CategoryGrid } from '@/components/category-grid';
import { OfferCard } from '@/components/offer-card';
import { ScreenHeader } from '@/components/screen-header';
import { SectionTitle } from '@/components/section-title';
import { ShowcaseBanner } from '@/components/showcase-banner';
import { OFFER_PHOTOS, SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import { useCatalogCity } from '@/features/location/catalog-city';
import { categoryDestination } from '@/features/categories/category-destination';
import { tokens } from '@/theme';

const SEARCH_LABEL = 'O que você deseja procurar?';
const TRENDING_TILE = { id: 'trending', name: 'Em Alta' };

function searchKey(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '');
}

export function HomeScreen() {
  const router = useRouter();
  const focused = useIsFocused();
  const [query, setQuery] = useState('');
  const { city, catalog } = useCatalogCity();
  const cityLabel = `${city.name} - ${city.state}`;
  const term = searchKey(query);
  const offers = catalog.dailyOffers.filter((offer) => searchKey(offer.title).includes(term));

  function openCategory(id: string) {
    if (id === TRENDING_TILE.id) {
      router.navigate('/em-alta');
      return;
    }

    const destination = categoryDestination(catalog, id);
    if (destination) router.navigate(destination);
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
          subtitle={cityLabel}
          style={styles.header}
          accessory={
            <View style={styles.avatar} accessibilityLabel="Visitante" accessible>
              <Text style={styles.actionLabel}>V</Text>
            </View>
          }
        />

        <View style={styles.accountActions}>
          <Link href="/entrar" push asChild>
            <Pressable
              accessibilityRole="link"
              style={StyleSheet.flatten([styles.accountAction, styles.signIn])}
            >
              <Text style={styles.actionLabel}>Entrar</Text>
            </Pressable>
          </Link>
          <Link href="/cadastro-de-empresa" push asChild>
            <Pressable accessibilityRole="link" style={styles.accountAction}>
              <Text style={styles.actionLabel}>Cadastrar-se</Text>
            </Pressable>
          </Link>
        </View>

        <ShowcaseBanner
          title="Compare preços e economize!"
          description="Encontre o menor preço perto de você."
          photo={SHOWCASE_PHOTOS.supermarket}
        />

        <View style={styles.search}>
          <AppIcon name="search" size={20} color={tokens.colors.background} />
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

        <View style={styles.section}>
          <SectionTitle title="Categorias" />
          <CategoryGrid
            categories={[TRENDING_TILE, ...catalog.categories]}
            featuredId={TRENDING_TILE.id}
            onCategoryPress={({ id }) => openCategory(id)}
            renderIcon={(category) => (
              <AppIcon name={categoryIconName(category.id)} color={tokens.colors.brandHighlight} />
            )}
          />
        </View>

        <View style={styles.section}>
          <SectionTitle title="Ofertas do Dia" />
          {offers.length > 0 ? (
            <View style={styles.offers}>
              {offers.map((offer) => (
                <View key={offer.id} style={styles.offer}>
                  <OfferCard
                    title={offer.title}
                    priceInCents={offer.priceInCents}
                    variant="tile"
                    photo={OFFER_PHOTOS[offer.id]}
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
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.md,
    backgroundColor: tokens.colors.text,
    borderRadius: tokens.radii.pill,
  },
  searchInput: {
    ...tokens.typography.body,
    flex: 1,
    minHeight: tokens.sizes.touchTarget,
    color: tokens.colors.background,
  },
  section: { gap: tokens.spacing.sm },
  offers: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  offer: { flex: 1, flexBasis: tokens.sizes.offerTile },
  empty: { ...tokens.typography.body, color: tokens.colors.textMuted },
});
