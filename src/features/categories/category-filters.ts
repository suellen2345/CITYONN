import { matchesSearch } from '@/utils/search-match';

import type { CategoryContent } from './category-content';

export type Segment = 'overview' | 'profiles' | 'products' | 'offers' | 'services' | 'events';
export type EventPeriod = 'upcoming' | 'today' | 'weekend' | 'week';
export type Filters = {
  query: string;
  subcategories: readonly string[];
  advertiser?: string;
  min?: string;
  max?: string;
  onlyOffers?: boolean;
  priceMode?: string;
  attendance?: string;
  order?: boolean;
  period?: EventPeriod;
  free?: boolean;
};

export const EMPTY_FILTERS: Filters = { query: '', subcategories: [] };

export function parsePrice(value?: string) {
  const clean = value?.trim();
  if (!clean || !/^\d+(?:[,.]\d{1,2})?$/.test(clean)) return;
  const cents = Math.round(Number(clean.replace(',', '.')) * 100);
  return Number.isSafeInteger(cents) ? cents : undefined;
}

export function filterScope(segment: Segment) {
  return {
    profiles: segment === 'profiles' || segment === 'overview',
    priced: segment !== 'profiles' && segment !== 'events',
    services: segment === 'services' || segment === 'overview',
    promotions: segment === 'products' || segment === 'services' || segment === 'overview',
    order: segment === 'products' || segment === 'offers',
  };
}

function dayNumber(timestamp: number, timezone: string) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: timezone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(timestamp);
  const number = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return Date.UTC(number('year'), number('month') - 1, number('day')) / 86400000;
}

export function inEventPeriod(start: string, period: EventPeriod, timezone: string, now: number) {
  if (period === 'upcoming') return true;
  const today = dayNumber(now, timezone);
  const day = dayNumber(Date.parse(start), timezone);
  if (period === 'today') return day === today;
  if (period === 'week') return day >= today && day < today + 7;
  const weekday = new Date(today * 86400000).getUTCDay();
  if (weekday === 0) return day === today;
  const saturday = today + 6 - weekday;
  return day === saturday || day === saturday + 1;
}

export function filterCategory(
  content: CategoryContent,
  filters: Filters,
  segment: Segment,
  timezone: string,
  now: number,
) {
  const scope = filterScope(segment);
  const min = scope.priced ? parsePrice(filters.min) : undefined;
  const max = scope.priced ? parsePrice(filters.max) : undefined;
  const price = (value?: number) =>
    (min === undefined && max === undefined) ||
    (value !== undefined && value >= (min ?? 0) && value <= (max ?? Infinity));
  const profileName = (id?: string) => content.profiles.find((profile) => profile.id === id)?.name;
  const subName = (id?: string) => content.subcategories.find((sub) => sub.id === id)?.name;
  const subMatches = (id?: string) =>
    !filters.subcategories.length || (!!id && filters.subcategories.includes(id));
  const advertiser = (id?: string) => !filters.advertiser || filters.advertiser === id;
  const matches = (...fields: (string | undefined)[]) => matchesSearch(filters.query, fields);
  const promoted = (kind: 'product' | 'service', id: string) =>
    !scope.promotions ||
    !filters.onlyOffers ||
    content.offers.some(({ target }) => target?.kind === kind && target.id === id);

  const profiles = content.profiles.filter(({ id, name }) => {
    const subs = content.classifications
      .filter((link) => link.businessId === id)
      .map(({ subcategoryId }) => subcategoryId);
    return (
      advertiser(id) &&
      (!filters.onlyOffers ||
        !scope.promotions ||
        content.offers.some((offer) => offer.advertiserId === id)) &&
      (!filters.subcategories.length || subs.some(subMatches)) &&
      matches(name, ...subs.map(subName))
    );
  });
  const products = content.products.filter(
    (item) =>
      advertiser(item.establishmentId) &&
      subMatches(item.subcategoryId) &&
      price(item.effectivePriceInCents) &&
      promoted('product', item.id) &&
      matches(
        item.name,
        item.identity.brand,
        item.identity.model,
        item.identity.variant,
        profileName(item.establishmentId),
        subName(item.subcategoryId),
      ),
  );
  const services = content.services.filter(
    (item) =>
      advertiser(item.establishmentId) &&
      subMatches(item.subcategoryId) &&
      price(item.priceMode === 'quote' ? undefined : item.effectivePriceInCents) &&
      (!scope.services || !filters.priceMode || item.priceMode === filters.priceMode) &&
      (!scope.services ||
        !filters.attendance ||
        item.attendance?.some((mode) => mode === filters.attendance)) &&
      promoted('service', item.id) &&
      matches(
        item.name,
        item.description,
        profileName(item.establishmentId),
        subName(item.subcategoryId),
      ),
  );
  const offers = content.offers.filter(
    (item) =>
      advertiser(item.advertiserId) &&
      subMatches(item.subcategoryId) &&
      price(item.priceInCents) &&
      matches(item.title, item.advertiserName, subName(item.subcategoryId)),
  );
  const events = content.events.filter(
    (item) =>
      Date.parse(item.endsAt) > now &&
      Date.parse(item.startsAt) > now &&
      subMatches(item.subcategoryId) &&
      (!filters.free || item.access === 'free') &&
      inEventPeriod(item.startsAt, filters.period ?? 'upcoming', timezone, now) &&
      matches(
        item.name,
        item.description,
        item.venue,
        profileName(item.establishmentId),
        subName(item.subcategoryId),
      ),
  );

  if (scope.order && filters.order) {
    products.sort(
      (a, b) => a.effectivePriceInCents - b.effectivePriceInCents || a.id.localeCompare(b.id),
    );
    offers.sort((a, b) => a.priceInCents - b.priceInCents || a.id.localeCompare(b.id));
  }
  return { ...content, profiles, products, services, offers, events };
}
