import { StyleSheet, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CouponCard } from '@/components/coupon-card';
import { EventCard } from '@/components/event-card';
import { OfferCard } from '@/components/offer-card';
import { OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { ServiceCard } from '@/features/business/service-card';
import { CompanyCard } from '@/features/categories/company-card';
import type { CityCatalog } from '@/services/catalog/catalog-source';
import type { SearchHit } from '@/services/catalog/global-search';
import { tokens } from '@/theme';

import type { SearchDestination } from './search-destination-screen';

function photo(id?: string) {
  return id ? (OFFER_PHOTOS[id] ?? PRODUCT_PHOTOS[id]) : undefined;
}

export function SearchResult({
  hit,
  catalog,
  date,
  open,
}: {
  hit: Exclude<SearchHit, { type: 'products' }>;
  catalog: CityCatalog;
  date: Intl.DateTimeFormat;
  open: (destination: SearchDestination) => void;
}) {
  const openProfile = (id: string) => open({ kind: 'perfil', id });
  switch (hit.type) {
    case 'businesses': {
      const categories = catalog.categories.filter(({ id }) =>
        hit.classifications.some(({ categoryId }) => categoryId === id),
      );
      const kind = { company: 'Empresa', professional: 'Profissional', organizer: 'Organizador' }[
        hit.entity.kind
      ];
      return (
        <CompanyCard
          company={hit.entity}
          context={[kind, ...categories.map(({ name }) => name)].join(' · ')}
          onPress={openProfile}
        />
      );
    }
    case 'events':
      return (
        <EventCard
          event={hit.entity}
          compact
          organizerName={hit.advertiserName}
          dateLabel={date.format(new Date(hit.entity.startsAt))}
          onOpen={() => open({ kind: 'evento', id: hit.id })}
        />
      );
    case 'coupons':
      return (
        <CouponCard
          benefit={hit.entity.benefit}
          advertiser={hit.advertiserName}
          conditions={hit.entity.conditions}
          validity={'Até ' + date.format(new Date(hit.entity.endsAt))}
        />
      );
    case 'offers': {
      const category = catalog.categories.find(({ id }) => id === hit.entity.categoryId);
      return (
        <View style={styles.result}>
          <OfferCard
            {...hit.entity}
            photo={photo(hit.entity.mediaId)}
            validityLabel={'Até ' + date.format(new Date(hit.entity.validUntil))}
          />
          {category && (
            <CatalogAction
              label={'Ver ofertas de ' + category.name}
              tone="text"
              style={styles.action}
              onPress={() => open({ kind: 'ofertas', id: category.slug })}
            />
          )}
        </View>
      );
    }
    case 'services':
      return (
        <ServiceCard
          service={hit.entity}
          provider={hit.advertiserName}
          onOpen={() => open({ kind: 'servico', id: hit.id })}
        />
      );
  }
}

const styles = StyleSheet.create({
  result: { backgroundColor: tokens.colors.card, borderRadius: tokens.radii.card },
  action: { alignSelf: 'flex-start', marginHorizontal: tokens.spacing.sm },
});
