import { CouponCard } from '@/components/coupon-card';
import { EventCard } from '@/components/event-card';
import { OfferCard } from '@/components/offer-card';
import { OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { ServiceCard } from '@/features/business/service-card';
import { CompanyCard } from '@/features/categories/company-card';
import { commercialImageSource } from '@/services/catalog/public-api';
import type { CityCatalog } from '@/services/catalog/catalog-source';
import type { SearchHit } from '@/services/catalog/global-search';

import type { SearchDestination } from './search-destination-screen';

function photo(id?: string) {
  return commercialImageSource(id) ?? (id ? (OFFER_PHOTOS[id] ?? PRODUCT_PHOTOS[id]) : undefined);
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
          logoId={hit.entity.media?.id}
          context={[catalog.isRemote ? undefined : kind, ...categories.map(({ name }) => name)]
            .filter(Boolean)
            .join(' · ')}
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
          onOpen={() => open({ kind: 'cupom', id: hit.id })}
          benefit={hit.entity.benefit}
          advertiser={hit.advertiserName}
          conditions={hit.entity.conditions}
          validity={'Até ' + date.format(new Date(hit.entity.endsAt))}
        />
      );
    case 'offers':
      return (
        <OfferCard
          {...hit.entity}
          photo={photo(hit.entity.mediaId)}
          validityLabel={'Até ' + date.format(new Date(hit.entity.validUntil))}
          onOpen={() => open({ kind: 'promocao', id: hit.id })}
        />
      );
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
