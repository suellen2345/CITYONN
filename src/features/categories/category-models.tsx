import { type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogPhoto } from '@/components/catalog-photo';
import { CatalogEmpty } from '@/components/catalog-screen';
import { EventCard } from '@/components/event-card';
import { OfferCard } from '@/components/offer-card';
import { PriceText } from '@/components/price-text';
import { SectionTitle } from '@/components/section-title';
import { OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { tokens } from '@/theme';
import type { CategoryModel } from '@/types';

import type { CategoryContent } from './category-content';
import type { Segment } from './category-filters';
import { CompanyCard } from './company-card';

type ModelProps = {
  content: CategoryContent;
  original: CategoryContent;
  segment: Segment;
  onSegment: (segment: Segment) => void;
  timezone: string;
  openProfile: (id: string) => void;
  openOffers: () => void;
};

type Group = { id: Segment; title: string; items: readonly ReactNode[]; action?: ReactNode };

function SegmentedCategory({
  groups,
  segment,
  onSegment,
}: {
  groups: readonly Group[];
  segment: Segment;
  onSegment: (segment: Segment) => void;
}) {
  const available = groups.filter(({ items }) => items.length > 0);
  if (!available.length)
    return <CatalogEmpty message="Ainda não há conteúdo público nesta categoria." />;
  const selected = available.find(({ id }) => id === segment);
  return (
    <>
      {(selected ? [selected] : available).map(({ id, items, title, action }) => (
        <View key={id} style={styles.section}>
          <SectionTitle title={title} compact />
          {selected || available.length === 1 ? items : items.slice(0, 2)}
          {!selected && items.length > 2 && available.length > 1 ? (
            <CatalogAction
              label={'Ver ' + title.toLocaleLowerCase('pt-BR')}
              tone="text"
              style={styles.profileAction}
              onPress={() => onSegment(id)}
            />
          ) : (
            action
          )}
        </View>
      ))}
    </>
  );
}

function photo(media?: string) {
  return media ? (OFFER_PHOTOS[media] ?? PRODUCT_PHOTOS[media]) : undefined;
}

function profiles({ content, openProfile }: ModelProps, title: string): Group {
  return {
    id: 'profiles',
    title,
    items: content.profiles.map((profile) => (
      <CompanyCard
        key={profile.id}
        company={profile}
        onPress={openProfile}
        context={
          profile.kind === 'professional'
            ? 'Profissional'
            : profile.kind === 'organizer'
              ? 'Organizador'
              : 'Empresa'
        }
      />
    )),
  };
}

function offers({ content, timezone, openOffers }: ModelProps, food = false): Group {
  const date = dateFormatter(timezone);
  return {
    id: 'offers',
    title: food ? 'Ofertas e combos' : 'Promoções vigentes',
    action: (
      <CatalogAction
        label="Abrir lista de ofertas"
        tone="text"
        style={styles.profileAction}
        onPress={openOffers}
      />
    ),
    items: content.offers.map((offer) => (
      <OfferCard
        key={offer.id}
        {...offer}
        variant={food ? 'editorial' : 'row'}
        photo={photo(offer.mediaId)}
        validityLabel={'Até ' + date.format(new Date(offer.validUntil))}
      />
    )),
  };
}

function products({ content, original, openProfile }: ModelProps, food = false): Group {
  return {
    id: 'products',
    title: food ? 'Pratos anunciados' : 'Produtos anunciados',
    items: content.products.map((listing) => (
      <View key={listing.id} style={[styles.card, food && styles.food]}>
        <CatalogPhoto
          source={photo(listing.media?.id)}
          style={food ? styles.foodPhoto : styles.photo}
        />
        <View style={styles.details}>
          <Text style={styles.title}>{listing.name}</Text>
          <PriceText priceInCents={listing.effectivePriceInCents} />
          {listing.stale && (
            <Text style={styles.copy}>Preço desatualizado. Confirme com o estabelecimento.</Text>
          )}
          <ProfileAction
            content={original}
            id={listing.establishmentId}
            openProfile={openProfile}
          />
        </View>
      </View>
    )),
  };
}

function services({ content, original, openProfile }: ModelProps): Group {
  return {
    id: 'services',
    title: 'Serviços anunciados',
    items: content.services.map((service) => (
      <View key={service.id} style={styles.card}>
        <CatalogPhoto source={photo(service.media?.id)} style={styles.photo} />
        <View style={styles.details}>
          <Text style={styles.title}>{service.name}</Text>
          {service.priceMode === 'quote' || service.effectivePriceInCents === undefined ? (
            <Text style={styles.copy}>Sob consulta</Text>
          ) : (
            <>
              {service.priceMode === 'from' && <Text style={styles.copy}>A partir de</Text>}
              <PriceText priceInCents={service.effectivePriceInCents} />
            </>
          )}
          <ProfileAction
            content={original}
            id={service.establishmentId}
            openProfile={openProfile}
          />
        </View>
      </View>
    )),
  };
}

function ProfileAction({
  content,
  id,
  openProfile,
}: Pick<ModelProps, 'content' | 'openProfile'> & { id: string }) {
  const profile = content.profiles.find((entry) => entry.id === id);
  return (
    profile && (
      <CatalogAction
        label={profile.name}
        accessibilityLabel={'Ver perfil de ' + profile.name}
        tone="text"
        style={styles.profileAction}
        onPress={() => openProfile(id)}
      />
    )
  );
}

function CommerceModel(props: ModelProps) {
  return (
    <SegmentedCategory
      segment={props.segment}
      onSegment={props.onSegment}
      groups={[
        offers(props),
        products(props),
        profiles(props, 'Estabelecimentos'),
        services(props),
      ]}
    />
  );
}

function FoodModel(props: ModelProps) {
  return (
    <SegmentedCategory
      segment={props.segment}
      onSegment={props.onSegment}
      groups={[
        profiles(props, 'Onde comer'),
        offers(props, true),
        products(props, true),
        services(props),
      ]}
    />
  );
}

function ServicesModel(props: ModelProps) {
  return (
    <SegmentedCategory
      segment={props.segment}
      onSegment={props.onSegment}
      groups={[
        profiles(props, 'Profissionais e empresas'),
        services(props),
        offers(props),
        products(props),
      ]}
    />
  );
}

function dateFormatter(timeZone: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  });
}

function EventsModel({ content, original, timezone }: ModelProps) {
  const date = dateFormatter(timezone);
  return (
    <View style={styles.section}>
      <SectionTitle title="Próximos eventos" compact />
      {content.events.length ? (
        content.events.map((event) => (
          <EventCard
            key={event.id}
            compact
            event={event}
            dateLabel={date.format(new Date(event.startsAt))}
            organizerName={original.profiles.find(({ id }) => id === event.establishmentId)?.name}
          />
        ))
      ) : (
        <CatalogEmpty message="Nenhum evento futuro nesta categoria." />
      )}
    </View>
  );
}

export const CATEGORY_MODELS = {
  commerce: CommerceModel,
  food: FoodModel,
  services: ServicesModel,
  events: EventsModel,
} satisfies Record<CategoryModel, (props: ModelProps) => ReactNode>;

const styles = StyleSheet.create({
  section: { gap: tokens.spacing.sm },
  card: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.card,
  },
  food: { flexDirection: 'column' },
  photo: {
    width: tokens.sizes.bottomBar,
    height: tokens.sizes.bottomBar,
    borderRadius: tokens.radii.button,
  },
  foodPhoto: { width: '100%', height: tokens.sizes.offerTile, borderRadius: tokens.radii.button },
  details: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  title: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  copy: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
  profileAction: { alignSelf: 'flex-start', paddingHorizontal: 0 },
});
