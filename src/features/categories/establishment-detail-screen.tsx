import { useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogPhoto } from '@/components/catalog-photo';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { CouponCard } from '@/components/coupon-card';
import { EventCard } from '@/components/event-card';
import { OfferCard } from '@/components/offer-card';
import { VisualSelector } from '@/components/visual-selector';
import { SectionTitle } from '@/components/section-title';
import { CATEGORY_PHOTOS, OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { ContactChannels } from '@/features/business/contact-channels';
import { ATTENDANCE_LABELS, ServiceCard } from '@/features/business/service-card';
import { useBusinessNavigation } from '@/features/business/use-business-navigation';
import { useCatalogCity } from '@/features/location/catalog-city';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { CatalogQueryState } from '@/components/catalog-query-state';
import {
  addAdvertiser,
  addCards,
  projectCoupon,
  projectEvent,
} from '@/services/catalog/remote-projections';
import { ProductCard } from '@/features/products/product-card';
import { resolveBusiness } from '@/services/catalog/business-discovery';
import { confirmedProduct, listingPromotion } from '@/services/catalog/product-discovery';
import { commercialImageSource } from '@/services/catalog/public-api';
import type { PublicAdvertiserContentSegmentV1 } from '@/services/catalog/transport/public-v1';
import { tokens } from '@/theme';

const KIND = {
  company: 'Empresa',
  professional: 'Profissional autônomo',
  organizer: 'Organizador de eventos',
};
const MEDIA = { ...CATEGORY_PHOTOS, ...OFFER_PHOTOS, ...PRODUCT_PHOTOS };
type Segment = 'about' | PublicAdvertiserContentSegmentV1;

export function EstablishmentDetailScreen({
  id,
  fromSearch = false,
}: {
  id: string;
  fromSearch?: boolean;
}) {
  const { catalog, city } = useCatalogCity();
  const profile = usePublicCatalogQuery('get_public_advertiser_v1', {
    p_city_id: city.id,
    p_advertiser_id: id,
    p_include_segments: true,
  });
  if ((profile.fetchStatus !== 'idle' && !profile.data) || profile.isError)
    return (
      <CatalogScreen title="Perfil comercial" showBack editorial>
        <CatalogQueryState query={profile} />
      </CatalogScreen>
    );
  const scoped = profile.data ? addAdvertiser(catalog, profile.data) : catalog;
  const business = resolveBusiness(scoped, id);
  if (!business)
    return (
      <CatalogScreen title="Perfil indisponível" showBack editorial>
        <CatalogEmpty message="Este anunciante não está disponível na cidade selecionada." />
      </CatalogScreen>
    );
  return (
    <Profile
      key={city.id + ':' + id}
      business={business}
      fromSearch={fromSearch}
      units={scoped.publicUnits}
      availableSegments={profile.data?.available_segments}
    />
  );
}

function Profile({
  business,
  fromSearch,
  units,
  availableSegments,
}: {
  business: NonNullable<ReturnType<typeof resolveBusiness>>;
  units?: import('@/services/catalog/catalog-source').CityCatalog['publicUnits'];
  fromSearch: boolean;
  availableSegments?: PublicAdvertiserContentSegmentV1[];
}) {
  const { city, catalog } = useCatalogCity();
  const { width } = useWindowDimensions();
  const coverHeight =
    Math.max(0, Math.min(width, tokens.sizes.contentWidth) - tokens.spacing.screenPadding * 2) / 2;
  const navigate = useBusinessNavigation(city.id, fromSearch);
  const [selected, setSelected] = useState<Segment>('about');
  const [cursor, setCursor] = useState<string>();
  const active =
    selected !== 'about' && availableSegments && !availableSegments.includes(selected)
      ? 'about'
      : selected;
  const content = usePublicCatalogQuery(
    'get_advertiser_content_v1',
    {
      p_city_id: city.id,
      p_advertiser_id: business.profile.id,
      p_segment: active === 'about' ? 'products' : active,
      p_cursor: cursor,
    },
    active !== 'about',
  );
  const snapshot = content.data;
  const projected = snapshot ? addCards(catalog, snapshot.items) : undefined;
  const { profile, categories, subcategories, contacts, address } = business;
  const products = projected?.listings ?? business.products;
  const services = projected?.services ?? business.services;
  const offers = projected?.promotionalOffers ?? business.offers;
  const coupons =
    snapshot?.segment === 'coupons'
      ? snapshot.items.map((item) =>
          projectCoupon({
            ...item,
            starts_at: snapshot.meta.server_time,
            benefit_description: item.name,
            benefit_value: null,
            benefit_type: 'descriptive',
            code: null,
          }),
        )
      : business.coupons;
  const events =
    snapshot?.segment === 'events'
      ? snapshot.items.map((item) => projectEvent(item, city.timezone))
      : business.events;
  const food =
    categories.some(({ model }) => model === 'food') &&
    products.every(({ categoryId }) =>
      categories.some(({ id, model }) => id === categoryId && model === 'food'),
    );
  const labels: Record<Segment, string> = {
    about: 'Sobre',
    products: food ? 'Pratos' : 'Produtos',
    services: 'Serviços',
    offers: 'Ofertas',
    coupons: 'Cupons',
    events: 'Eventos',
  };
  const segments = (Object.keys(labels) as Segment[]).filter(
    (key) =>
      key === 'about' ||
      (availableSegments?.includes(key) ?? (units !== undefined || business[key].length > 0)),
  );
  const date = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: city.timezone,
  });
  const stamp = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: city.timezone });
  const initials = profile.name
    .split(' ')
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toLocaleUpperCase('pt-BR');
  const logo =
    commercialImageSource(profile.media?.id) ?? (profile.media && MEDIA[profile.media.id]);
  const cover =
    commercialImageSource(profile.cover?.id) ?? (profile.cover && MEDIA[profile.cover.id]);
  const categoryNames = [...new Set(categories.map(({ name }) => name))];
  const specialties = [...new Set(subcategories.map(({ name }) => name))].filter(
    (name) => !categoryNames.includes(name),
  );
  return (
    <CatalogScreen title="Perfil comercial" showBack editorial>
      {!!cover && (
        <View style={styles.group}>
          <CatalogPhoto source={cover} style={[styles.cover, { height: coverHeight }]} />
          {!units && <Text style={styles.caption}>Foto ilustrativa</Text>}
        </View>
      )}
      <View style={styles.hero}>
        {logo ? (
          <CatalogPhoto source={logo} resizeMode="contain" style={styles.logo} />
        ) : (
          <View style={styles.logo} aria-hidden>
            <Text style={styles.initials}>{initials}</Text>
          </View>
        )}
        <View style={styles.identity}>
          <Text accessibilityRole="header" style={styles.name}>
            {profile.name}
          </Text>
          <Text style={styles.caption}>
            {city.name} – {city.state} · {KIND[profile.kind]}
          </Text>
          {!!categoryNames.length && <Text style={styles.copy}>{categoryNames.join(' · ')}</Text>}
          {!!specialties.length && <Text style={styles.caption}>{specialties.join(' · ')}</Text>}
        </View>
      </View>
      {segments.length > 1 && (
        <VisualSelector
          horizontal
          label="Conteúdo do anunciante"
          variant="chips"
          options={['Sobre', ...segments.slice(1).map((key) => labels[key])]}
          selection={labels[active]}
          onSelect={(label) => {
            setCursor(undefined);
            setSelected(segments.find((key) => labels[key] === label) ?? 'about');
          }}
        />
      )}
      {active === 'about' && (
        <View style={styles.group}>
          {!!profile.description && <Text style={styles.copy}>{profile.description}</Text>}
          <ContactChannels contacts={contacts} />
          {Object.entries(units ?? {}).map(([id, unit]) => (
            <Text key={id} style={styles.copy}>
              {[unit.name, unit.address].filter(Boolean).join(' · ')}
            </Text>
          ))}
          {!!(address || profile.serviceArea || profile.attendance?.length || profile.hours) && (
            <View style={styles.attendance}>
              <SectionTitle compact title="Atendimento e localização" />
              {!!address && <Text style={styles.copy}>Endereço comercial: {address}</Text>}
              {!!profile.serviceArea && (
                <Text style={styles.copy}>Área de atendimento: {profile.serviceArea}</Text>
              )}
              {!!profile.attendance?.length && (
                <Text style={styles.copy}>
                  Atendimento:{' '}
                  {profile.attendance.map((mode) => ATTENDANCE_LABELS[mode]).join(' · ')}
                </Text>
              )}
              {!!profile.hours && (
                <Text style={styles.copy}>Horários informados: {profile.hours}</Text>
              )}
            </View>
          )}
          {segments.length === 1 && (
            <CatalogEmpty message="Este anunciante ainda não tem publicações disponíveis." />
          )}
        </View>
      )}
      {active !== 'about' && units && <CatalogQueryState query={content} />}
      {active !== 'about' && units && snapshot?.items.length === 0 && (
        <CatalogEmpty message="Nenhuma publicação disponível neste segmento." />
      )}
      {active === 'products' &&
        products.map((listing) => {
          const linked = confirmedProduct(catalog, listing);
          const promo = listingPromotion(catalog, listing.id);
          return (
            <View key={listing.id} style={styles.group}>
              <ProductCard
                entry={{ kind: 'anuncio', id: listing.id, listing, advertiserName: profile.name }}
                onOpen={navigate.product}
                confirmation={
                  listing.priceConfirmedAt
                    ? 'Confirmado em ' + stamp.format(new Date(listing.priceConfirmedAt))
                    : undefined
                }
                promotion={
                  promo
                    ? { ...promo, validity: date.format(new Date(promo.validUntil)) }
                    : undefined
                }
              />
              {linked && (
                <CatalogAction
                  label={'Ver produto no catálogo: ' + linked.name}
                  tone="text"
                  style={styles.inline}
                  onPress={() => navigate.product({ kind: 'catalogo', id: linked.id })}
                />
              )}
            </View>
          );
        })}
      {active === 'services' &&
        services.map((service) => (
          <ServiceCard
            key={service.id}
            service={service}
            onOpen={() => navigate.service(service.id)}
          />
        ))}
      {active === 'offers' &&
        offers.map((offer) => (
          <OfferCard
            key={offer.id}
            {...offer}
            onOpen={() => navigate.promotion(offer.id)}
            photo={
              commercialImageSource(offer.mediaId) ??
              (offer.mediaId ? MEDIA[offer.mediaId] : undefined)
            }
            validityLabel={'Até ' + date.format(new Date(offer.validUntil))}
          />
        ))}
      {active === 'coupons' &&
        coupons.map((coupon) => (
          <CouponCard
            key={coupon.id}
            benefit={coupon.benefit}
            onOpen={() => navigate.coupon(coupon.id)}
            advertiser={profile.name}
            conditions={coupon.conditions}
            validity={'Até ' + date.format(new Date(coupon.endsAt))}
          />
        ))}
      {active === 'events' &&
        events.map((event) => (
          <EventCard key={event.id} event={event} compact onOpen={() => navigate.event(event.id)} />
        ))}
      {!!cursor && (
        <CatalogAction label="Primeira página" tone="text" onPress={() => setCursor(undefined)} />
      )}
      {!!snapshot?.page_info.next_cursor && (
        <CatalogAction
          label="Próxima página"
          tone="neutral"
          onPress={() => setCursor(snapshot.page_info.next_cursor ?? undefined)}
        />
      )}
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
  },
  identity: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  cover: { width: '100%', borderRadius: tokens.radii.card },
  logo: {
    width: tokens.sizes.bottomBar,
    height: tokens.sizes.bottomBar,
    backgroundColor: tokens.colors.elevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.button,
  },
  initials: { ...tokens.typography.heading, color: tokens.colors.accentText },
  name: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  caption: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
  attendance: {
    padding: tokens.spacing.md,
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.card,
    gap: tokens.spacing.sm,
  },
  copy: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  group: { gap: tokens.spacing.sm },
  inline: { alignSelf: 'flex-start', paddingHorizontal: 0 },
});
