import { validCoordinates } from '@/utils/geography';
import type { CatalogProduct, Period, ProductIdentity, Publication } from '@/types';

import type { CatalogRecords, CityCatalog } from './catalog-source';

const PRICE_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

export function isCurrentPrice(confirmedAt: string, now: number) {
  const age = now - Date.parse(confirmedAt);
  return age >= 0 && age <= PRICE_MAX_AGE;
}

function isNotEnded(period: Period, now: number) {
  return period.endedAt === undefined || now < Date.parse(period.endedAt);
}

function isPositivePrice(price: number | undefined): price is number {
  return price !== undefined && Number.isSafeInteger(price) && price > 0;
}

export function isInPeriod(period: Period, now: number) {
  return (
    isNotEnded(period, now) && Date.parse(period.startsAt) <= now && now < Date.parse(period.endsAt)
  );
}

export function sameIdentity(a: ProductIdentity, b: ProductIdentity) {
  return (
    a.brand === b.brand &&
    a.model === b.model &&
    a.variant === b.variant &&
    a.quantity === b.quantity &&
    a.unit === b.unit
  );
}

export function comparePrices(catalog: CityCatalog, product: CatalogProduct) {
  const identity = catalog.products.find(({ id }) => id === product.id);
  if (!identity) return [];
  const stores = new Map(catalog.establishments.map((store) => [store.id, store.name]));
  const eligible = catalog.listings
    .flatMap((listing) => {
      const storeName = stores.get(listing.establishmentId);
      if (
        !storeName ||
        listing.stale ||
        !listing.catalogLink?.confirmed ||
        listing.catalogLink.productId !== identity.id ||
        !sameIdentity(listing.identity, identity)
      )
        return [];
      return [
        {
          id: listing.id,
          establishmentId: listing.establishmentId,
          storeName,
          priceInCents: listing.effectivePriceInCents,
        },
      ];
    })
    .sort(
      (a, b) =>
        a.priceInCents - b.priceInCents ||
        a.storeName.localeCompare(b.storeName, 'pt-BR') ||
        a.id.localeCompare(b.id),
    );
  const seen = new Set<string>();
  const quotes = eligible.filter(({ establishmentId }) => {
    if (seen.has(establishmentId)) return false;
    seen.add(establishmentId);
    return true;
  });
  const lowest = quotes[0]?.priceInCents;
  const tied = quotes.filter((quote) => quote.priceInCents === lowest).length > 1;
  return quotes.map((quote) => ({
    ...quote,
    isLowest: quotes.length > 1 && quote.priceInCents === lowest,
    tied: tied && quote.priceInCents === lowest,
  }));
}

export function projectCity(
  records: CatalogRecords,
  cityId: string,
  now: number,
): CityCatalog | null {
  const city = records.cities.find((city) => city.id === cityId && city.enabled);
  if (!city) return null;
  const categories = records.categories
    .filter((category) => category.enabled)
    .sort((a, b) => a.order - b.order);
  const categoryIds = new Set(categories.map(({ id }) => id));
  const subcategories = records.subcategories.filter(
    (item) => item.enabled && categoryIds.has(item.categoryId),
  );
  const subcategoryById = new Map(subcategories.map((item) => [item.id, item]));
  const activeClassifications = records.classifications.filter(
    ({ categoryId, subcategoryId }) =>
      categoryIds.has(categoryId) &&
      (!subcategoryId || subcategoryById.get(subcategoryId)?.categoryId === categoryId),
  );
  const profiles = records.profiles.filter(
    (profile) =>
      profile.cityId === cityId &&
      profile.status === 'approved' &&
      activeClassifications.some(
        (link) => link.businessId === profile.id && categoryIds.has(link.categoryId),
      ),
  );
  const profileIds = new Set(profiles.map(({ id }) => id));
  function isPublic(item: Publication) {
    return (
      profileIds.has(item.establishmentId) &&
      item.status === 'published' &&
      !item.moderated &&
      categoryIds.has(item.categoryId) &&
      activeClassifications.some(
        (link) =>
          link.businessId === item.establishmentId &&
          link.categoryId === item.categoryId &&
          (!link.subcategoryId || link.subcategoryId === item.subcategoryId),
      ) &&
      (!item.subcategoryId ||
        subcategories.some(
          (sub) => sub.id === item.subcategoryId && sub.categoryId === item.categoryId,
        ))
    );
  }

  const products = records.listings.filter(
    (item) => isPublic(item) && isPositivePrice(item.priceInCents),
  );
  const services = records.services.filter(isPublic);
  const candidates = records.promotions.flatMap((promotion) => {
    if (!isInPeriod(promotion, now)) return [];
    const target = (promotion.target.kind === 'product' ? products : services).find(
      (item) => item.id === promotion.target.id,
    );
    if (
      !target ||
      target.establishmentId !== promotion.establishmentId ||
      target.categoryId !== promotion.categoryId ||
      (promotion.subcategoryId !== undefined && promotion.subcategoryId !== target.subcategoryId) ||
      !isPublic({ ...promotion, subcategoryId: target.subcategoryId }) ||
      ('priceMode' in target && target.priceMode === 'quote') ||
      !isPositivePrice(target.priceInCents) ||
      !Number.isSafeInteger(promotion.priceInCents) ||
      promotion.priceInCents <= 0 ||
      promotion.priceInCents >= target.priceInCents
    )
      return [];
    return [
      {
        promotion,
        target,
        basePrice: target.priceInCents,
        key: promotion.target.kind + ':' + target.id,
      },
    ];
  });
  // Durante conflito de dados ativos, nenhuma promoção prevalece no read model.
  const active = candidates.filter(
    (item) => candidates.filter((other) => other.key === item.key).length === 1,
  );
  const effective = new Map(active.map(({ key, promotion }) => [key, promotion.priceInCents]));
  const profileNames = new Map(profiles.map(({ id, name }) => [id, name]));
  const promotionalOffers = active.map(({ promotion, target, basePrice }) => ({
    id: promotion.id,
    title: target.name,
    advertiserName: profileNames.get(target.establishmentId) ?? '',
    advertiserId: target.establishmentId,
    target: promotion.target,
    previousPriceInCents: basePrice,
    priceInCents: promotion.priceInCents,
    discountPercent: Math.floor(((basePrice - promotion.priceInCents) * 100) / basePrice),
    validUntil: promotion.endsAt,
    startsAt: promotion.startsAt,
    conditions: promotion.conditions,
    description: promotion.description,
    categoryId: target.categoryId,
    subcategoryId: target.subcategoryId,
    mediaId: (promotion.media ?? target.media)?.id,
  }));

  const format = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: city.timezone,
  });
  const events = records.events
    .filter(
      (event) =>
        isPublic(event) &&
        !event.cancelled &&
        isNotEnded(event, now) &&
        Date.parse(event.startsAt) < Date.parse(event.endsAt) &&
        now < Date.parse(event.endsAt),
    )
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    .map((event) => ({ ...event, dateLabel: format.format(new Date(event.startsAt)) }));
  const featured = new Set<string>();
  const features = records.features
    .filter((feature) => {
      if (!feature.enabled || feature.cityId !== cityId || !isInPeriod(feature, now)) return false;
      const { kind, id } = feature.target;
      if (kind === 'profile') return profileIds.has(id);
      if (kind === 'event') return events.some((event) => event.id === id);
      return promotionalOffers.some((offer) => offer.id === id);
    })
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
    .filter(({ target }) => {
      const key = target.kind + ':' + target.id;
      if (featured.has(key)) return false;
      featured.add(key);
      return true;
    });

  const publicServices = services.map((service) => ({
    ...service,
    effectivePriceInCents:
      service.priceMode === 'quote' || !isPositivePrice(service.priceInCents)
        ? undefined
        : (effective.get('service:' + service.id) ?? service.priceInCents),
  }));
  const categoryPages: CityCatalog['categoryPages'] = categories.map((category) => {
    const page = {
      category,
      slug: category.slug,
      banner: {
        title: category.presentation.bannerTitle,
        description: category.presentation.bannerDescription,
      },
    };
    if (category.model === 'events') return { ...page, variant: 'events' };
    if (category.model === 'services')
      return {
        ...page,
        variant: 'services',
        services: profiles.flatMap((profile) => {
          const service = publicServices.find(
            (item) => item.categoryId === category.id && item.establishmentId === profile.id,
          );
          if (!service || profile.kind === 'organizer') return [];
          return [
            {
              id: profile.id,
              name: profile.name,
              kind: profile.kind,
              service: { name: service.name, priceInCents: service.effectivePriceInCents },
            },
          ];
        }),
      };
    return {
      ...page,
      variant: 'companies',
      companies: profiles
        .filter((profile) =>
          activeClassifications.some(
            (link) => link.businessId === profile.id && link.categoryId === category.id,
          ),
        )
        .map(({ id, name }) => ({ id, name })),
    };
  });
  return {
    city,
    projectedAt: now,
    categories,
    subcategories,
    categoryPages,
    establishments: profiles.map(
      ({ id, name, kind, media, description, cover, serviceArea, hours, attendance }) => ({
        id,
        name,
        kind,
        media,
        description,
        cover,
        serviceArea,
        hours,
        attendance,
      }),
    ),
    contacts: records.contacts.filter(
      (contact) => contact.public && profileIds.has(contact.businessId),
    ),
    classifications: activeClassifications.filter(
      (link) => profileIds.has(link.businessId) && categoryIds.has(link.categoryId),
    ),
    mapLocations: records.locations.filter(
      (location) =>
        location.cityId === cityId &&
        location.public &&
        location.confirmed &&
        profileIds.has(location.businessId) &&
        location.address.trim() &&
        validCoordinates(location),
    ),
    products: records.products.filter((product) =>
      products.some(
        (listing) =>
          listing.catalogLink?.confirmed &&
          listing.catalogLink.productId === product.id &&
          sameIdentity(listing.identity, product),
      ),
    ),
    listings: products.map((listing) => ({
      ...listing,
      stale: !isCurrentPrice(listing.priceConfirmedAt, now),
      effectivePriceInCents: effective.get('product:' + listing.id) ?? listing.priceInCents,
    })),
    services: publicServices,
    promotionalOffers,
    events,
    upcomingEvents: events.filter((event) => Date.parse(event.startsAt) > now),
    coupons: records.coupons.filter((coupon) => isPublic(coupon) && isInPeriod(coupon, now)),
    features,
  };
}
