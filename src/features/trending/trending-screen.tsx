import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { AppIcon, categoryIconName } from '@/components/app-icon';
import { CategoryGrid } from '@/components/category-grid';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { ShowcaseBanner } from '@/components/showcase-banner';
import { VisualSelector } from '@/components/visual-selector';
import { OFFER_PHOTOS, SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import { categoryDestination } from '@/features/categories/category-destination';
import { useCatalogCity } from '@/features/location/catalog-city';
import { tokens } from '@/theme';

const STORE_CATEGORIES = new Set([
  'supermarkets',
  'stores',
  'pharmacies',
  'pet-shops',
  'fashion',
  'electronics',
  'furniture',
]);
const SERVICE_CATEGORIES = new Set(['services', 'restaurants']);

export function TrendingScreen() {
  const router = useRouter();
  const [selection, setSelection] = useState('Todos');
  const { catalog } = useCatalogCity();
  const categories = catalog.categories.filter(({ id }) => {
    if (id === 'beauty' || id === 'events') return false;
    if (selection === 'Todos') return true;
    if (selection === 'Lojas') return STORE_CATEGORIES.has(id);
    if (selection === 'Serviços') return SERVICE_CATEGORIES.has(id);
    return !STORE_CATEGORIES.has(id) && !SERVICE_CATEGORIES.has(id);
  });
  const offers = catalog.trendingOffers;

  return (
    <CatalogScreen title="Em Alta" showBack>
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
          renderIcon={({ id }) => (
            <AppIcon name={categoryIconName(id)} color={tokens.colors.brandHighlight} />
          )}
        />
      ) : (
        <CatalogEmpty message="Nenhuma categoria neste filtro." />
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
          <CatalogEmpty />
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
