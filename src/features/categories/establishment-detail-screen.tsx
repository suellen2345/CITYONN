import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogPhoto } from '@/components/catalog-photo';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { CouponCard } from '@/components/coupon-card';
import { EventCard } from '@/components/event-card';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { CATEGORY_PHOTOS, OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { ContactChannels } from '@/features/business/contact-channels';
import { ATTENDANCE_LABELS, ServiceCard } from '@/features/business/service-card';
import { useBusinessNavigation } from '@/features/business/use-business-navigation';
import { useCatalogCity } from '@/features/location/catalog-city';
import { ProductCard } from '@/features/products/product-card';
import { resolveBusiness } from '@/services/catalog/business-discovery';
import { confirmedProduct, listingPromotion } from '@/services/catalog/product-discovery';
import { tokens } from '@/theme';

const KIND = {
  company: 'Empresa',
  professional: 'Profissional autônomo',
  organizer: 'Organizador de eventos',
};
const MEDIA = { ...CATEGORY_PHOTOS, ...OFFER_PHOTOS, ...PRODUCT_PHOTOS };
type Segment = 'about' | 'products' | 'services' | 'offers' | 'coupons' | 'events';

export function EstablishmentDetailScreen({
  id,
  fromSearch = false,
}: {
  id: string;
  fromSearch?: boolean;
}) {
  const { catalog, city } = useCatalogCity();
  const business = resolveBusiness(catalog, id);
  if (!business)
    return (
      <CatalogScreen title="Perfil indisponível" showBack editorial>
        <CatalogEmpty message="Este anunciante não está disponível na cidade selecionada." />
      </CatalogScreen>
    );
  return <Profile key={city.id + ':' + id} business={business} fromSearch={fromSearch} />;
}

function Profile({
  business,
  fromSearch,
}: {
  business: NonNullable<ReturnType<typeof resolveBusiness>>;
  fromSearch: boolean;
}) {
  const { city, catalog } = useCatalogCity();
  const navigate = useBusinessNavigation(city.id, fromSearch);
  const [selected, setSelected] = useState<Segment>('about');
  const {
    profile,
    categories,
    subcategories,
    products,
    services,
    offers,
    coupons,
    events,
    contacts,
    address,
  } = business;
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
    (key) => key === 'about' || business[key].length > 0,
  );
  const active = segments.includes(selected) ? selected : 'about';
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
  const logo = profile.media && MEDIA[profile.media.id];
  const cover = profile.cover && MEDIA[profile.cover.id];
  return (
    <CatalogScreen
      title={profile.name}
      subtitle={city.name + ' – ' + city.state}
      showBack
      editorial
    >
      {cover && <CatalogPhoto source={cover} style={styles.cover} />}
      <View style={styles.hero}>
        {logo ? (
          <CatalogPhoto source={logo} resizeMode="contain" style={styles.logo} />
        ) : (
          <View style={styles.logo} aria-hidden>
            <Text style={styles.initials}>{initials}</Text>
          </View>
        )}
        <View style={styles.identity}>
          <Text style={styles.kind}>{KIND[profile.kind]}</Text>
          <Text style={styles.copy}>
            {[...categories, ...subcategories].map(({ name }) => name).join(' · ')}
          </Text>
        </View>
      </View>
      {segments.length > 1 && (
        <View style={styles.strip}>
          {segments.map((key) => (
            <CatalogAction
              key={key}
              label={labels[key]}
              tone={active === key ? 'brand' : 'neutral'}
              accessibilityState={{ selected: active === key }}
              onPress={() => setSelected(key)}
            />
          ))}
        </View>
      )}
      {active === 'about' && (
        <View style={styles.group}>
          <SectionTitle compact title="Sobre o anunciante" />
          {!!profile.description && <Text style={styles.copy}>{profile.description}</Text>}
          {!!address && <Text style={styles.copy}>Endereço comercial: {address}</Text>}
          {!!profile.serviceArea && (
            <Text style={styles.copy}>Área de atendimento: {profile.serviceArea}</Text>
          )}
          {!!profile.attendance?.length && (
            <Text style={styles.copy}>
              Atendimento: {profile.attendance.map((mode) => ATTENDANCE_LABELS[mode]).join(' · ')}
            </Text>
          )}
          {!!profile.hours && <Text style={styles.copy}>Horários informados: {profile.hours}</Text>}
          {segments.length === 1 && (
            <CatalogEmpty message="Este anunciante ainda não tem publicações disponíveis." />
          )}
          <ContactChannels contacts={contacts} />
        </View>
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
                confirmation={'Confirmado em ' + stamp.format(new Date(listing.priceConfirmedAt))}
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
            photo={offer.mediaId ? MEDIA[offer.mediaId] : undefined}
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
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.card,
  },
  identity: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  cover: { width: '100%', height: tokens.sizes.offerTile * 2, borderRadius: tokens.radii.card },
  logo: {
    width: tokens.sizes.bottomBar,
    height: tokens.sizes.bottomBar,
    backgroundColor: tokens.colors.elevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.button,
  },
  initials: { ...tokens.typography.heading, color: tokens.colors.accentText },
  kind: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  copy: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  strip: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  group: { gap: tokens.spacing.sm },
  inline: { alignSelf: 'flex-start', paddingHorizontal: 0 },
});
