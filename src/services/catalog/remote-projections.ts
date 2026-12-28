import type { BusinessContact, CatalogProduct } from '@/types';

import type { CityCatalog, OfferPreview } from './catalog-source';
import { formatPublicAddress } from './remote-catalog';
import type * as DTO from './transport/public-v1';

type Card = DTO.PublicCatalogCardV1;
type Product = Extract<Card, { segment: 'products' }>;
type Service = Extract<Card, { segment: 'services' }>;

export function projectIdentity(
  item: Pick<
    DTO.PublicCatalogIdentityV1,
    'id' | 'name' | 'brand' | 'model' | 'variant' | 'quantity' | 'unit' | 'media'
  >,
): CatalogProduct {
  return {
    id: item.id,
    name: item.name,
    brand: item.brand ?? '',
    model: item.model ?? undefined,
    variant: item.variant ?? undefined,
    quantity: item.quantity ?? 0,
    unit: item.unit ?? '',
    media: item.media ?? undefined,
  };
}

function publication(item: Exclude<Card, { segment: 'businesses' }>) {
  return {
    id: item.id,
    establishmentId: item.advertiser.id,
    categoryId: item.classifications[0]?.category_id ?? '',
    subcategoryId: item.classifications[0]?.subcategory_id ?? undefined,
    status: 'published' as const,
    moderated: false,
    media: item.media ?? undefined,
  };
}

export function projectListing(
  item: Product &
    Partial<
      Pick<DTO.PublicProductListingV1, 'price_current' | 'price_confirmed_at' | 'description'>
    >,
) {
  const identity = projectIdentity({ ...item, name: item.title });
  if (item.price_cents === null) return [];
  return [
    {
      ...publication(item),
      name: item.title,
      description: item.description,
      identity,
      catalogLink: item.catalog_product_id
        ? { productId: item.catalog_product_id, confirmed: true }
        : undefined,
      priceInCents: item.normal_price_cents ?? item.price_cents,
      effectivePriceInCents: item.price_cents,
      priceConfirmedAt: item.price_confirmed_at ?? '',
      stale: item.price_current === false,
    },
  ];
}

export function projectService(item: Service) {
  return {
    ...publication(item),
    name: item.title,
    description: item.description,
    priceMode: item.pricing_type,
    attendance: item.attendance,
    priceInCents: item.normal_price_cents ?? undefined,
    effectivePriceInCents: item.price_cents ?? undefined,
  };
}

export function projectOffer(
  item: Extract<Card, { segment: 'offers' }> & Partial<DTO.PublicPromotionItemV1>,
): OfferPreview[] {
  if (item.price_cents === null) return [];
  return [
    {
      id: item.id,
      title: item.title,
      advertiserId: item.advertiser.id,
      advertiserName: item.advertiser.name,
      priceInCents: item.price_cents,
      previousPriceInCents: item.normal_price_cents,
      discountPercent: item.discount_percent,
      validUntil: item.valid_until,
      startsAt: item.starts_at,
      conditions: item.conditions,
      categoryId: item.classifications[0]?.category_id ?? '',
      subcategoryId: item.classifications[0]?.subcategory_id ?? undefined,
      target: { kind: item.listing_kind, id: item.listing_id },
      mediaId: item.media?.id,
    },
  ];
}

export function projectCoupon(item: DTO.PublicCouponItemV1) {
  return {
    ...publication(item),
    name: item.name,
    benefit: item.benefit_description,
    conditions: item.conditions,
    code: item.code ?? undefined,
    startsAt: item.starts_at,
    endsAt: item.valid_until,
    demo: false,
  };
}

export function projectEvent(
  item: Extract<Card, { segment: 'events' }> & Partial<DTO.PublicAgendaItemV1>,
  timezone: string,
) {
  return {
    ...publication(item),
    name: item.title,
    description: item.description ?? '',
    venue: item.venue_name ?? '',
    publicAddress: item.venue_address ?? undefined,
    startsAt: item.starts_at,
    endsAt: item.ends_at,
    access: item.admission_type === 'unknown' ? undefined : item.admission_type,
    priceInCents: item.price_cents ?? undefined,
    conditions: item.admission_conditions ?? undefined,
    cancelled: false,
    dateLabel: new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: timezone }).format(
      new Date(item.starts_at),
    ),
  };
}

export function projectContacts(
  advertiserId: string,
  contacts: DTO.PublicAdvertiserV1['contacts'],
): BusinessContact[] {
  return contacts.flatMap((item) => {
    const kind = item.type;
    if (
      kind !== 'whatsapp' &&
      kind !== 'phone' &&
      kind !== 'website' &&
      kind !== 'email' &&
      kind !== 'social'
    )
      return [];
    return [
      { businessId: advertiserId, kind, value: item.value, public: true, demo: item.is_demo },
    ];
  });
}

export function addAdvertiser(catalog: CityCatalog, item: DTO.PublicAdvertiserV1): CityCatalog {
  return {
    ...catalog,
    establishments: [
      {
        id: item.id,
        name: item.name,
        kind: item.type === 'autonomous' ? 'professional' : item.type,
        description: item.description,
        media: item.media?.logo ?? undefined,
        cover: item.media?.cover ?? undefined,
      },
    ],
    classifications: item.classifications.map((part) => ({
      businessId: item.id,
      categoryId: part.category_id,
      subcategoryId: part.subcategory_id ?? undefined,
    })),
    contacts: projectContacts(item.id, item.contacts),
    publicUnits: Object.fromEntries(
      item.locations.map((unit) => [
        unit.id,
        {
          businessId: item.id,
          name: unit.name,
          address: unit.address ? formatPublicAddress(unit.address) : undefined,
        },
      ]),
    ),
  };
}

export function addCards(catalog: CityCatalog, items: readonly Card[]): CityCatalog {
  const profiles = new Map(catalog.establishments.map((item) => [item.id, item]));
  const links = new Map(catalog.classifications.map((item) => [JSON.stringify(item), item]));
  for (const item of items) {
    if (!profiles.has(item.advertiser.id)) {
      profiles.set(item.advertiser.id, {
        ...item.advertiser,
        kind: 'company',
        media: item.segment === 'businesses' ? (item.media?.logo ?? undefined) : undefined,
      });
    }
    for (const part of item.classifications) {
      const link = {
        businessId: item.advertiser.id,
        categoryId: part.category_id,
        subcategoryId: part.subcategory_id ?? undefined,
      };
      links.set(JSON.stringify(link), link);
    }
  }
  return {
    ...catalog,
    establishments: [...profiles.values()],
    classifications: [...links.values()],
    listings: items.flatMap((item) => (item.segment === 'products' ? projectListing(item) : [])),
    services: items.flatMap((item) => (item.segment === 'services' ? [projectService(item)] : [])),
    promotionalOffers: items.flatMap((item) =>
      item.segment === 'offers' ? projectOffer(item) : [],
    ),
    events: items.flatMap((item) =>
      item.segment === 'events' ? [projectEvent(item, catalog.city.timezone)] : [],
    ),
  };
}
