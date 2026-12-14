import { StyleSheet, Text, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { CategoryGrid } from '@/components/category-grid';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { ShowcaseBanner } from '@/components/showcase-banner';
import { VisualSelector } from '@/components/visual-selector';
import { useLaunchCatalog } from '@/hooks/use-launch-catalog';
import { tokens } from '@/theme';

const CATEGORY_SYMBOLS: Readonly<Partial<Record<string, string>>> = {
  supermarkets: '▤',
  pharmacies: '✚',
  restaurants: '≋',
  'pet-shops': '♧',
  construction: '▦',
  fashion: '◇',
  electronics: '▯',
  furniture: '▰',
};

export function TrendingScreen() {
  const catalog = useLaunchCatalog();
  const categories =
    catalog?.categories.filter(({ id }) => Object.hasOwn(CATEGORY_SYMBOLS, id)) ?? [];
  const offers = catalog?.trendingOffers ?? [];

  return (
    <CatalogScreen title="Em Alta" standalone>
      <VisualSelector
        label="Categorias em alta"
        options={['Todos', 'Lojas', 'Serviços', 'Mais']}
        variant="chips"
      />
      {categories.length > 0 && (
        <CategoryGrid
          categories={categories}
          columns={2}
          renderIcon={({ id }) => (
            <Text aria-hidden style={styles.categoryIcon}>
              {CATEGORY_SYMBOLS[id]}
            </Text>
          )}
        />
      )}
      <View style={styles.section}>
        <SectionTitle title="Ofertas em Alta" />
        {offers.length > 0 ? (
          offers.map((offer) => (
            <OfferCard
              key={offer.id}
              title={offer.title}
              priceInCents={offer.priceInCents}
              icon={
                <Text aria-hidden style={styles.offerIcon}>
                  ▯
                </Text>
              }
            />
          ))
        ) : (
          <CatalogEmpty loading={catalog === undefined} />
        )}
      </View>
      <ShowcaseBanner
        title="Bar, Restaurante e Lanchonete"
        description="Pega já o seu!"
        symbol="◔"
      />
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  section: { gap: tokens.spacing.sm },
  categoryIcon: { ...tokens.typography.heading, color: tokens.colors.brandHighlight },
  offerIcon: { ...tokens.typography.heading, color: tokens.colors.text },
});
