import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { EventCard } from '@/components/event-card';
import { OfferCard } from '@/components/offer-card';
import { ServiceCard } from '@/features/business/service-card';
import { ProductCard } from '@/features/products/product-card';
import type { CityCatalog } from '@/services/catalog/catalog-source';
import { discoverProducts, type ProductDestination } from '@/services/catalog/product-discovery';
import { SectionTitle } from '@/components/section-title';
import { OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { commercialImageSource } from '@/services/catalog/public-api';
import { tokens } from '@/theme';
import type { CategoryModel } from '@/types';

import type { CategoryContent } from './category-content';
import type { Segment } from './category-filters';
import { CompanyCard } from './company-card';

type ModelProps = {
  content: CategoryContent;
  catalog: CityCatalog;
  openProduct: (destination: ProductDestination) => void;
  openService: (id: string) => void;
  original: CategoryContent;
  segment: Segment;
  onSegment: (segment: Segment) => void;
  timezone: string;
  openProfile: (id: string) => void;
  openOffers: () => void;
  openPromotion: (id: string) => void;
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
  return (
    commercialImageSource(media) ??
    (media ? (OFFER_PHOTOS[media] ?? PRODUCT_PHOTOS[media]) : undefined)
  );
}

function profiles({ content, openProfile }: ModelProps, title: string): Group {
  return {
    id: 'profiles',
    title,
    items: content.profiles.map((profile) => (
      <CompanyCard
        key={profile.id}
        company={profile}
        logoId={profile.media?.id}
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

function offers({ content, timezone, openOffers, openPromotion }: ModelProps, food = false): Group {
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
        onOpen={() => openPromotion(offer.id)}
        variant={food ? 'editorial' : 'row'}
        photo={photo(offer.mediaId)}
        validityLabel={'Até ' + date.format(new Date(offer.validUntil))}
      />
    )),
  };
}

function products({ content, catalog, openProduct }: ModelProps, food = false): Group {
  return {
    id: 'products',
    title: food ? 'Pratos anunciados' : 'Produtos anunciados',
    items: discoverProducts(catalog, content.products).map((entry) => (
      <ProductCard key={entry.kind + ':' + entry.id} entry={entry} onOpen={openProduct} />
    )),
  };
}
function services({ content, original, openService }: ModelProps): Group {
  return {
    id: 'services',
    title: 'Serviços anunciados',
    items: content.services.map((service) => (
      <ServiceCard
        key={service.id}
        service={service}
        provider={original.profiles.find(({ id }) => id === service.establishmentId)?.name}
        onOpen={() => openService(service.id)}
      />
    )),
  };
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
      <SectionTitle
        title={
          content.events.some(({ startsAt }) => Date.parse(startsAt) <= content.projectedAt)
            ? 'Agenda de eventos'
            : 'Próximos eventos'
        }
        compact
      />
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
  profileAction: { alignSelf: 'flex-start', paddingHorizontal: 0 },
});
