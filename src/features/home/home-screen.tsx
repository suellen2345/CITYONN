import { Link, useRouter } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import { useState } from 'react';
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

        <View style={styles.accountActions}>
          <Link href="/entrar" push asChild>
            <CatalogAction
              label="Entrar"
              accessibilityRole="link"
              tone="secondary"
              style={styles.accountAction}
            />
          </Link>
          <Link href="/cadastro-de-empresa" push asChild>
            <CatalogAction
              label="Cadastrar-se"
              accessibilityRole="link"
              style={styles.accountAction}
            />
          </Link>
        </View>

        <ShowcaseBanner
          editorial
          title="Compare preços e economize!"
          description="Encontre o menor preço perto de você."
          photo={SHOWCASE_PHOTOS.supermarket}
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
            categories={[TRENDING_TILE, ...catalog.categories]}
            featuredId={TRENDING_TILE.id}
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
  accountActions: { flexDirection: 'row', gap: tokens.spacing.sm },
  accountAction: { flex: 1 },
  actionLabel: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  section: { gap: tokens.spacing.sm },
  offers: { gap: tokens.spacing.sm },
  offer: { width: 112 },
  empty: { ...tokens.typography.body, color: tokens.colors.textMuted },
});
