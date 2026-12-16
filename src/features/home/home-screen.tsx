import { useRouter, useSegments } from 'expo-router';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { BrandLogo } from '@/components/brand-logo';
import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { CatalogPhoto } from '@/components/catalog-photo';
import { CategoryGrid } from '@/components/category-grid';
import { EventCard } from '@/components/event-card';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { OFFER_PHOTOS, PRODUCT_PHOTOS, SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import { categoryDestination } from '@/features/categories/category-destination';
import { CompanyCard } from '@/features/categories/company-card';
import { useCatalogCity } from '@/features/location/catalog-city';
import { publicDetailPath } from '@/features/navigation/public-tabs';
import type { OfferPreview } from '@/services/catalog/catalog-source';
import { tokens } from '@/theme';

import { selectHomeContent } from './home-content';

export function HomeScreen() {
  const router = useRouter();
  const { width, fontScale } = useWindowDimensions();
  const segments = useSegments();
  const { city, catalog } = useCatalogCity();
  const { categories, offers, highlights, events } = selectHomeContent(catalog);
  const date = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: city.timezone,
  });
  const agenda = catalog.categories.find((category) => category.model === 'events');

  function openCategory(id: string) {
    const destination = categoryDestination(catalog, id, segments);
    if (destination) router.navigate(destination);
  }

  function renderOffer(offer: OfferPreview) {
    const photo = offer.mediaId
      ? (OFFER_PHOTOS[offer.mediaId] ?? PRODUCT_PHOTOS[offer.mediaId])
      : undefined;
    return (
      <OfferCard
        key={offer.id}
        variant="preview"
        {...offer}
        photo={photo}
        validityLabel={'Até ' + date.format(new Date(offer.validUntil))}
      />
    );
  }

  return (
    <CatalogScreen
      title={<BrandLogo />}
      editorial
      accessory={
        <CatalogAction
          label={city.name + ' – ' + city.state}
          accessibilityLabel={
            'Cidade atual: ' + city.name + ' – ' + city.state + '. Ver opções no mapa'
          }
          icon="map-pin"
          tone="neutral"
          style={styles.city}
          onPress={() => router.navigate('/mapa')}
        />
      }
    >
      <CatalogAction
        label="Busca global (em preparação)"
        icon="search"
        tone="neutral"
        style={styles.search}
        onPress={() => router.navigate('/busca')}
      />

      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <Text accessibilityRole="header" style={styles.heroTitle}>
            Descubra {city.name}
          </Text>
          <Text style={styles.description}>
            Comércio local, serviços, ofertas e eventos em um só lugar.
          </Text>
          <CatalogAction
            label="Explorar a cidade"
            tone="brand"
            style={styles.heroAction}
            onPress={() => router.navigate('/explorar')}
          />
        </View>
        {width / fontScale >= 300 && (
          <CatalogPhoto source={SHOWCASE_PHOTOS.store} style={styles.heroImage} />
        )}
      </View>

      <View style={styles.section}>
        <SectionTitle
          compact
          title="Categorias principais"
          action={
            <CatalogAction
              label="Ver todas"
              accessibilityLabel="Ver todas as categorias"
              tone="text"
              style={styles.inline}
              onPress={() => router.navigate('/explorar')}
            />
          }
        />
        {categories.length ? (
          <CategoryGrid categories={categories} onCategoryPress={({ id }) => openCategory(id)} />
        ) : (
          <CatalogEmpty message="Nenhuma categoria em destaque nesta cidade." />
        )}
      </View>

      <View style={styles.section}>
        <SectionTitle
          compact
          title="Ofertas vigentes"
          action={
            <CatalogAction
              label="Ver ofertas"
              tone="text"
              style={styles.inline}
              onPress={() => router.navigate('/ofertas-e-cupons')}
            />
          }
        />
        {offers.length ? (
          offers.map(renderOffer)
        ) : (
          <CatalogEmpty message="Nenhuma outra oferta vigente nesta cidade." />
        )}
      </View>

      <View style={styles.shortcuts}>
        <CatalogAction
          label="Mapa da cidade"
          icon="map-pin"
          tone="neutral"
          style={styles.shortcut}
          onPress={() => router.navigate('/mapa')}
        />
        <CatalogAction
          label="Comparar preços"
          icon="search"
          tone="neutral"
          style={styles.shortcut}
          onPress={() => router.navigate('/comparacao-de-preco')}
        />
      </View>

      {highlights.length > 0 && (
        <View style={styles.section}>
          <SectionTitle compact title="Destaques da cidade" />
          {highlights.map((item) => {
            if (item.kind === 'profile')
              return (
                <CompanyCard
                  key={'profile:' + item.profile.id}
                  company={item.profile}
                  onPress={(id) =>
                    router.navigate({
                      pathname: publicDetailPath(segments, 'estabelecimentos/[id]'),
                      params: { id },
                    })
                  }
                />
              );
            if (item.kind === 'event')
              return <EventCard key={'event:' + item.event.id} event={item.event} compact />;
            const page = catalog.categoryPages.find(
              (entry) => entry.category.id === item.offer.categoryId,
            );
            if (!page) return null;
            return (
              <View key={'promotion:' + item.offer.id} style={styles.highlight}>
                {renderOffer(item.offer)}
                <CatalogAction
                  label={'Ofertas de ' + page.category.name}
                  tone="text"
                  style={styles.highlightAction}
                  onPress={() =>
                    router.navigate({
                      pathname: publicDetailPath(segments, 'ofertas-da-categoria/[slug]'),
                      params: { slug: page.slug },
                    })
                  }
                />
              </View>
            );
          })}
        </View>
      )}

      {events.length > 0 && (
        <View style={styles.section}>
          <SectionTitle
            compact
            title="Próximos eventos"
            action={
              agenda && (
                <CatalogAction
                  label="Ver agenda"
                  tone="text"
                  style={styles.inline}
                  onPress={() => openCategory(agenda.id)}
                />
              )
            }
          />
          {events.map((event) => (
            <EventCard key={event.id} event={event} compact />
          ))}
        </View>
      )}

      {!catalog.establishments.length && (
        <CatalogEmpty message="Ainda não há anunciantes disponíveis nesta cidade." />
      )}
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  city: { flexShrink: 1 },
  search: { justifyContent: 'flex-start', backgroundColor: tokens.colors.elevated },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    padding: tokens.spacing.lg,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.card,
  },
  heroCopy: { flex: 1, minWidth: 0, gap: tokens.spacing.sm },
  heroTitle: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  description: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
  heroImage: {
    width: '31%',
    height: tokens.sizes.bottomBar * 2,
    borderRadius: tokens.radii.button,
  },
  heroAction: { alignSelf: 'flex-start', marginTop: tokens.spacing.xs },
  section: { gap: tokens.spacing.sm },
  inline: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  shortcuts: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  shortcut: { flexGrow: 1, flexBasis: 145 },
  highlightAction: { alignSelf: 'flex-start', marginHorizontal: tokens.spacing.md },
  highlight: {
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.card,
    paddingBottom: tokens.spacing.xs,
    paddingHorizontal: tokens.spacing.xs,
  },
});
