import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { CategoryGrid } from '@/components/category-grid';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { ShowcaseBanner } from '@/components/showcase-banner';
import { VisualSelector } from '@/components/visual-selector';
import { OFFER_PHOTOS, SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import { categoryDestination } from '@/features/categories/category-destination';
import { useCatalogCity } from '@/features/location/catalog-city';
import { tokens } from '@/theme';

export function TrendingScreen() {
  const router = useRouter();
  const [selection, setSelection] = useState('Todos');
  const { catalog } = useCatalogCity();
  const categories = catalog.categories.filter(({ model }) => {
    if (selection === 'Lojas') return model === 'commerce';
    if (selection === 'Serviços') return model === 'services';
    return true;
  });
  const offers = catalog.trendingOffers;

  return (
    <CatalogScreen title="Em Alta" showBack editorial>
      <VisualSelector
        label="Categorias em alta"
        options={['Todos', 'Lojas', 'Serviços', 'Mais']}
        variant="chips"
        selection={selection}
        onSelect={setSelection}
      />
      {categories.length > 0 ? (
        <CategoryGrid
          categories={categories}
          columns={2}
          onCategoryPress={({ id }) => {
            const destination = categoryDestination(catalog, id);
            if (destination) router.push(destination);
          }}
        />
      ) : (
        <CatalogEmpty message="Nenhuma categoria neste filtro." />
      )}
      <View style={styles.section}>
        <SectionTitle compact title="Destaques editoriais" />
        {offers.length > 0 ? (
          offers.map((offer) => (
            <OfferCard
              key={offer.id}
              title={offer.title}
              priceInCents={offer.priceInCents}
              photo={offer.mediaId ? OFFER_PHOTOS[offer.mediaId] : undefined}
            />
          ))
        ) : (
          <CatalogEmpty />
        )}
      </View>
      <ShowcaseBanner
        editorial
        title="Bar, Restaurante e Lanchonete"
        description="Pega já o seu!"
        photo={SHOWCASE_PHOTOS.restaurant}
      />
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({ section: { gap: tokens.spacing.sm } });
