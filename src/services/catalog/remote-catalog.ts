import { PASSOS_COMMERCIAL_BOUNDS } from '@/constants/commercial-geography';
import type { CatalogCategory, City } from '@/types';

import type { CatalogEvent, CityCatalog, OfferPreview } from './catalog-source';
import { publicRpc } from './public-api';
import type {
  PublicCityV1,
  PublicCategoriesV1,
  PublicHomeV1,
  PublicEventV1,
  PublicHomeCategoryV1,
  PublicOfferV1,
  PublicPageV1,
} from './transport/public-v1';

function cityFromDTO(city: PublicCityV1): City {
  return {
    id: city.id,
    name: city.name,
    state: city.state,
    timezone: city.timezone,
    enabled: true,
    geography: {
      center: { latitude: city.center_latitude, longitude: city.center_longitude },
      viewport: { latitudeDelta: 0.08, longitudeDelta: 0.08 },
      bounds: city.slug === 'passos' && city.state === 'MG' ? PASSOS_COMMERCIAL_BOUNDS : undefined,
    },
  };
}

function categoryFromDTO(item: PublicHomeCategoryV1, homeOrder?: number): CatalogCategory {
  return {
    id: item.id,
    name: item.name,
    slug: item.slug,
    iconKey: item.icon_key,
    model: item.presentation_model,
    order: item.display_order,
    enabled: true,
    homeOrder,
    presentation: { bannerTitle: item.name, bannerDescription: '' },
  };
}

async function readPages<T extends { id: string }>(
  read: (cursor?: string) => Promise<PublicPageV1<T> | null>,
) {
  const items = new Map<string, T>();
  const visited = new Set<string>();
  let cursor: string | undefined;
  do {
    const page = await read(cursor);
    if (!page) break;
    for (const item of page.items) items.set(item.id, item);
    cursor = page.page_info.next_cursor ?? undefined;
    if (cursor && visited.has(cursor)) throw new Error('Cursor repetido pelo catálogo.');
    if (cursor) visited.add(cursor);
  } while (cursor);
  return [...items.values()];
}

export async function listRemoteCities(signal?: AbortSignal) {
  return (
    await readPages((cursor) =>
      publicRpc('get_cities_v1', { p_limit: 50, p_cursor: cursor }, signal),
    )
  ).map(cityFromDTO);
}

export function formatPublicAddress(
  address: NonNullable<
    import('./transport/public-v1').PublicAdvertiserV1['locations'][number]['address']
  >,
) {
  return [
    address.street,
    address.number,
    address.complement,
    address.neighborhood,
    address.postal_code,
  ]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(', ');
}

function homeOffer(item: PublicOfferV1): OfferPreview {
  return {
    id: item.id,
    title: item.title,
    priceInCents: item.effective_price_cents,
    previousPriceInCents: item.normal_price_cents,
    discountPercent: item.discount_percent,
    validUntil: item.valid_until,
    advertiserId: item.advertiser.id,
    advertiserName: item.advertiser.name,
    target: { kind: item.kind, id: item.listing_id },
    categoryId: '',
    mediaId: item.media?.id,
  };
}

function homeEvent(item: PublicEventV1): CatalogEvent {
  return {
    id: item.id,
    name: item.title,
    establishmentId: '',
    categoryId: '',
    startsAt: item.starts_at,
    endsAt: item.ends_at,
    venue: item.venue_name ?? '',
    publicAddress: item.venue_address ?? undefined,
    access: item.admission_type === 'unknown' ? undefined : item.admission_type,
    priceInCents: item.admission_price_cents ?? undefined,
    media: item.media ?? undefined,
    dateLabel: '',
    description: '',
    cancelled: false,
    status: 'published',
    moderated: false,
  };
}

export function projectRemoteHome(home: PublicHomeV1): NonNullable<CityCatalog['remoteHome']> {
  const highlights: NonNullable<CityCatalog['remoteHome']>['highlights'] =
    home.editorial_highlights.map((item) => {
      switch (item.kind) {
        case 'event':
          return { kind: item.kind, event: homeEvent(item.target) };
        case 'promotion':
          return { kind: item.kind, offer: homeOffer(item.target) };
        case 'profile':
          return {
            kind: item.kind,
            profile: {
              id: item.target.id,
              name: item.target.name,
              kind: 'company',
              media: item.target.media?.logo ?? undefined,
            },
          };
        default:
          return { kind: 'publication', publicationKind: item.kind, item: item.target };
      }
    });
  return {
    categories: home.categories.map((item) => categoryFromDTO(item)),
    offers: home.offers.map(homeOffer),
    highlights,
    events: home.upcoming_events.map(homeEvent),
  };
}

export function projectRemoteCity(city: City, taxonomy: PublicCategoriesV1): CityCatalog {
  const categories = taxonomy.items.map((item) => categoryFromDTO(item));
  return {
    city,
    isRemote: true,
    projectedAt: Date.parse(taxonomy.meta.server_time),
    categories,
    subcategories: taxonomy.items.flatMap(({ subcategories }) =>
      subcategories.map((item) => ({
        id: item.id,
        name: item.name,
        categoryId: item.category_id,
        order: item.display_order,
        enabled: true,
      })),
    ),
    categoryPages: categories.map((category) => {
      const page = {
        category,
        slug: category.slug,
        banner: {
          title: category.presentation.bannerTitle,
          description: category.presentation.bannerDescription,
        },
      };
      if (category.model === 'events') return { ...page, variant: 'events' };
      if (category.model === 'services') return { ...page, variant: 'services', services: [] };
      return { ...page, variant: 'companies', companies: [] };
    }),
    establishments: [],
    classifications: [],
    contacts: [],
    mapLocations: [],
    listings: [],
    products: [],
    services: [],
    promotionalOffers: [],
    events: [],
    upcomingEvents: [],
    coupons: [],
    features: [],
  };
}

export async function getRemoteMap(
  params: Parameters<typeof publicRpc<'get_map_locations_v1'>>[1],
  signal?: AbortSignal,
) {
  const locations = await readPages((cursor) =>
    publicRpc('get_map_locations_v1', { ...params, p_cursor: cursor, p_limit: 50 }, signal),
  );
  const establishments = new Map<string, CityCatalog['establishments'][number]>();
  const classifications = new Map<string, CityCatalog['classifications'][number]>();
  const mapLocations = locations.map((item) => {
    establishments.set(item.advertiser.id, {
      ...item.advertiser,
      kind: 'company',
      media: item.media?.logo ?? undefined,
    });
    for (const classification of item.classifications) {
      const key = JSON.stringify([
        item.advertiser.id,
        classification.category_id,
        classification.subcategory_id,
      ]);
      classifications.set(key, {
        businessId: item.advertiser.id,
        categoryId: classification.category_id,
        subcategoryId: classification.subcategory_id ?? undefined,
      });
    }
    return {
      id: item.id,
      cityId: item.city_id,
      businessId: item.advertiser.id,
      public: true,
      confirmed: true,
      demo: item.is_demo === true,
      latitude: item.latitude,
      longitude: item.longitude,
      address: formatPublicAddress(item.address),
    };
  });
  return {
    establishments: [...establishments.values()],
    classifications: [...classifications.values()],
    mapLocations,
  };
}
