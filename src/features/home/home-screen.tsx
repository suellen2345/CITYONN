import { useSegments, useRouter, useScrollToTop } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import { useRef, type ComponentRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/brand-logo';
import { CatalogAction } from '@/components/catalog-action';
import { CategoryGrid } from '@/components/category-grid';
import { OfferCard } from '@/components/offer-card';
import { ScreenHeader } from '@/components/screen-header';
import { SearchField } from '@/components/search-field';
import { SectionTitle } from '@/components/section-title';
import { ShowcaseBanner } from '@/components/showcase-banner';
import { OFFER_PHOTOS, SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import { useCatalogCity } from '@/features/location/catalog-city';
import { categoryDestination } from '@/features/categories/category-destination';
import { tokens } from '@/theme';

const SEARCH_LABEL = 'Filtrar ofertas do dia';

function searchKey(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '');
}

export function HomeScreen() {
  const router = useRouter();
  const segments: readonly string[] = useSegments();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scroll);
  const focused = useIsFocused();
  const [query, setQuery] = useState('');
  const { city, catalog } = useCatalogCity();
  const cityLabel = `${city.name} - ${city.state}`;
  const term = searchKey(query);
  const offers = catalog.dailyOffers.filter((offer) => searchKey(offer.title).includes(term));

  function openCategory(id: string) {
    const destination = categoryDestination(catalog, id, segments);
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
        ref={scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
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

        <CatalogAction
          label="Busca global (em preparação)"
          tone="text"
          onPress={() => router.navigate('/busca')}
        />

        <ShowcaseBanner
          editorial
          title="Compare preços e economize!"
          description="Encontre o menor preço perto de você."
          photo={SHOWCASE_PHOTOS.supermarket}
          actionLabel="Comparar preços"
          onAction={() => router.navigate('/comparacao-de-preco')}
        />

        <SearchField
          accessibilityLabel={SEARCH_LABEL}
          autoCapitalize="none"
          autoCorrect={false}
          inputMode="search"
          returnKeyType="search"
          placeholder={SEARCH_LABEL}
          value={query}
          onChangeText={setQuery}
        />

        <View style={styles.section}>
          <SectionTitle title="Categorias" compact />
          <CategoryGrid
            categories={catalog.categories}
            onCategoryPress={({ id }) => openCategory(id)}
          />
        </View>

        <View style={styles.section}>
          <SectionTitle title="Ofertas do Dia" compact />
          {offers.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.offers}
              keyboardShouldPersistTaps="handled"
            >
              {offers.map((offer) => (
                <View key={offer.id} style={styles.offer}>
                  <OfferCard
                    title={offer.title}
                    priceInCents={offer.priceInCents}
                    variant="tile"
                    photo={offer.mediaId ? OFFER_PHOTOS[offer.mediaId] : undefined}
                  />
                </View>
              ))}
            </ScrollView>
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
    paddingHorizontal: tokens.spacing.screenPadding,
    paddingBottom: tokens.spacing.sectionGap,
    gap: tokens.spacing.sectionGap,
  },
  header: { paddingHorizontal: 0, paddingBottom: 0 },
  avatar: {
    width: tokens.sizes.touchTarget,
    height: tokens.sizes.touchTarget,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionLabel: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  section: { gap: tokens.spacing.sm },
  offers: { gap: tokens.spacing.sm },
  offer: { width: 112 },
  empty: { ...tokens.typography.body, color: tokens.colors.textMuted },
});
