import { useRouter, useSegments } from 'expo-router';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { BrandLogo } from '@/components/brand-logo';
import { CatalogAction } from '@/components/catalog-action';
import { CatalogQueryState } from '@/components/catalog-query-state';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { projectRemoteHome } from '@/services/catalog/remote-catalog';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { CategoryGrid } from '@/components/category-grid';
import { EventCard } from '@/components/event-card';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { categoryDestination } from '@/features/categories/category-destination';
import { CompanyCard } from '@/features/categories/company-card';
import { useCatalogCity } from '@/features/location/catalog-city';
import { publicDetailPath } from '@/features/navigation/public-tabs';
import { commercialImageSource } from '@/services/catalog/public-api';
import type { OfferPreview } from '@/services/catalog/catalog-source';
import { tokens } from '@/theme';

import { selectHomeContent } from './home-content';

export function HomeScreen() {
  const router = useRouter();
  const { width, fontScale } = useWindowDimensions();
  const segments = useSegments();
  const { city, catalog } = useCatalogCity();
  const home = usePublicCatalogQuery('get_home_v1', { p_city_id: city.id }, !!catalog.isRemote);
  const { categories, offers, highlights, events } = selectHomeContent(
    home.data ? { ...catalog, remoteHome: projectRemoteHome(home.data) } : catalog,
  );
  const date = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
    timeZone: city.timezone,
  });
  const time = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: city.timezone,
  });
  const formatDay = (value: string) => date.format(new Date(value)).replace(' de ', ' ');
  const formatTime = (value: string) => time.format(new Date(value)).replace(':', 'h');
  const eventLabel = (value: string) => formatDay(value) + ' · ' + formatTime(value);
  const agenda = catalog.categories.find((category) => category.model === 'events');

  function openCategory(id: string) {
    const destination = categoryDestination(catalog, id, segments);
    if (destination) router.navigate(destination);
  }

  function openPromotion(id: string) {
    router.push({ pathname: publicDetailPath(segments, 'promocoes/[id]'), params: { id } });
  }

  function renderOffer(offer: OfferPreview, variant: 'preview' | 'editorial' = 'preview') {
    const photo =
      commercialImageSource(offer.mediaId) ??
      (offer.mediaId ? (OFFER_PHOTOS[offer.mediaId] ?? PRODUCT_PHOTOS[offer.mediaId]) : undefined);
    return (
      <OfferCard
        key={offer.id}
        variant={variant}
        onOpen={variant === 'preview' ? () => openPromotion(offer.id) : undefined}
        {...offer}
        photo={photo}
        validityLabel={
          'Até ' + formatDay(offer.validUntil) + ', às ' + formatTime(offer.validUntil)
        }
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
          tone="text"
          style={styles.city}
          onPress={() => router.navigate('/mapa')}
        />
      }
    >
      <CatalogAction
        label="Busca global"
        icon="search"
        tone="search"
        onPress={() => router.navigate('/busca')}
      />

      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <Text accessibilityRole="header" style={styles.heroTitle}>
            Descubra {city.name}
          </Text>
          <Text style={styles.description}>
            {catalog.isRemote
              ? 'Explore o comércio local.'
              : 'Explore o comércio local com dados fictícios de demonstração.'}
          </Text>
          <CatalogAction
            label="Explorar a cidade"
            tone="text"
            style={styles.heroAction}
            onPress={() => router.navigate('/explorar')}
          />
        </View>
      </View>

      {catalog.isRemote && (home.isPending || home.isError || home.data === null) ? (
        home.data === null ? (
          <CatalogEmpty message="Esta cidade está indisponível." />
        ) : (
          <CatalogQueryState query={home} />
        )
      ) : (
        <>
          <View style={styles.section}>
            <SectionTitle compact title="Categorias principais" />
            {categories.length ? (
              <CategoryGrid
                discovery
                categories={categories}
                onCategoryPress={({ id }) => openCategory(id)}
                extra={{
                  label: 'Ver todas',
                  accessibilityLabel: 'Ver todas as categorias',
                  onPress: () => router.navigate('/explorar'),
                }}
              />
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
              <View style={styles.offerGrid}>
                {offers.map((offer) => (
                  <View
                    key={offer.id}
                    style={[styles.offerCell, width / fontScale < 300 && styles.fullCell]}
                  >
                    {renderOffer(offer)}
                  </View>
                ))}
              </View>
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
              icon="chart"
              tone="neutral"
              style={styles.shortcut}
              onPress={() => router.navigate('/comparacao-de-preco')}
            />
          </View>

          {highlights.length > 0 && (
            <View style={styles.section}>
              <SectionTitle compact title="Destaques da cidade" />
              {highlights.map((item) => {
                if (item.kind === 'publication') {
                  const { id, title } = item.item;
                  return (
                    <CatalogAction
                      key={id}
                      label={title}
                      tone="row"
                      onPress={() => {
                        if (item.publicationKind === 'product_listing') {
                          router.push({
                            pathname: publicDetailPath(segments, 'produtos/[kind]/[id]'),
                            params: { kind: 'anuncio', id },
                          });
                        } else {
                          router.push({
                            pathname: publicDetailPath(
                              segments,
                              item.publicationKind === 'coupon' ? 'cupons/[id]' : 'servicos/[id]',
                            ),
                            params: { id },
                          });
                        }
                      }}
                    />
                  );
                }
                if (item.kind === 'profile')
                  return (
                    <CompanyCard
                      key={'profile:' + item.profile.id}
                      company={item.profile}
                      logoId={item.profile.media?.id}
                      onPress={(id) =>
                        router.navigate({
                          pathname: publicDetailPath(segments, 'estabelecimentos/[id]'),
                          params: { id },
                        })
                      }
                    />
                  );
                if (item.kind === 'event')
                  return (
                    <EventCard
                      key={'event:' + item.event.id}
                      event={item.event}
                      compact
                      dateLabel={eventLabel(item.event.startsAt)}
                    />
                  );
                return (
                  <View key={'promotion:' + item.offer.id} style={styles.highlight}>
                    {renderOffer(item.offer, 'editorial')}
                    <CatalogAction
                      label="Ver promoção"
                      tone="text"
                      style={styles.highlightAction}
                      onPress={() => openPromotion(item.offer.id)}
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
                <EventCard
                  key={event.id}
                  event={event}
                  compact
                  dateLabel={eventLabel(event.startsAt)}
                />
              ))}
            </View>
          )}

          {!catalog.isRemote && !catalog.establishments.length && (
            <CatalogEmpty message="Ainda não há anunciantes disponíveis nesta cidade." />
          )}
        </>
      )}
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  city: { flexShrink: 1, paddingHorizontal: 0 },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: tokens.colors.primary,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.card,
  },
  heroCopy: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  heroTitle: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  description: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
  offerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  offerCell: { flexGrow: 1, flexBasis: '47%', minWidth: 0 },
  fullCell: { flexBasis: '100%' },

  heroAction: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  section: { gap: tokens.spacing.sm },
  inline: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  shortcuts: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  shortcut: {
    flexGrow: 1,
    flexBasis: '47%',
    minHeight: tokens.sizes.bottomBar,
    paddingHorizontal: tokens.spacing.sm,
  },
  highlightAction: { alignSelf: 'flex-start', marginHorizontal: tokens.spacing.sm },
  highlight: {
    backgroundColor: tokens.colors.elevated,
    borderRadius: tokens.radii.card,
    paddingBottom: tokens.spacing.xs,
  },
});
