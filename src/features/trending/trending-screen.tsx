import { StyleSheet, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { AppIcon, categoryIconName } from '@/components/app-icon';
import { CategoryGrid } from '@/components/category-grid';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { ShowcaseBanner } from '@/components/showcase-banner';
import { VisualSelector } from '@/components/visual-selector';
import { OFFER_PHOTOS, SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import { useLaunchCatalog } from '@/hooks/use-launch-catalog';
import { tokens } from '@/theme';

export function TrendingScreen() {
  const catalog = useLaunchCatalog();
  const categories =
    catalog?.categories.filter(({ id }) => id !== 'beauty' && id !== 'events') ?? [];
  const offers = catalog?.trendingOffers ?? [];

  return (
    <CatalogScreen title="Em Alta">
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
            <AppIcon name={categoryIconName(id)} color={tokens.colors.brandHighlight} />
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
              photo={OFFER_PHOTOS[offer.id]}
            />
          ))
        ) : (
          <CatalogEmpty loading={catalog === undefined} />
        )}
      </View>
      <ShowcaseBanner
        title="Bar, Restaurante e Lanchonete"
        description="Pega já o seu!"
        photo={SHOWCASE_PHOTOS.restaurant}
      />
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({ section: { gap: tokens.spacing.sm } });
