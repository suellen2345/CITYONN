// Validate network data before an adapter consumes it; database row types stay private.
function isCityPageV1(value) {
  const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const exact = (x, keys) => object(x) && keys.every(key => Object.hasOwn(x, key));
  if (!exact(value, ['items', 'page_info', 'meta']) || !Array.isArray(value.items) ||
      !exact(value.page_info, ['has_more', 'next_cursor']) ||
      typeof value.page_info.has_more !== 'boolean' ||
      !(value.page_info.next_cursor === null || typeof value.page_info.next_cursor === 'string') ||
      value.page_info.has_more !== (value.page_info.next_cursor !== null) ||
      !exact(value.meta, ['server_time']) || typeof value.meta.server_time !== 'string' ||
      !Number.isFinite(Date.parse(value.meta.server_time))) return false;
  return value.items.every(city => exact(city, ['id','name','state','country_code','slug','timezone','center_latitude','center_longitude']) &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(city.id) &&
    ['name','state','country_code','slug','timezone'].every(key => typeof city[key] === 'string') &&
    typeof city.center_latitude === 'number' && Number.isFinite(city.center_latitude) && city.center_latitude >= -90 && city.center_latitude <= 90 &&
    typeof city.center_longitude === 'number' && Number.isFinite(city.center_longitude) && city.center_longitude >= -180 && city.center_longitude <= 180);
}

const string = value => typeof value === 'string';
const integer = Number.isSafeInteger;
const uuid = value => string(value) && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
const timestamp = value => string(value) && Number.isFinite(Date.parse(value));
const list = (value, limit, validate) => Array.isArray(value) && value.length <= limit && value.every(validate);
const named = value => uuid(value?.id) && string(value.name);
const category = value => named(value) && string(value.slug) && string(value.icon_key) &&
  integer(value.display_order) && ['commerce', 'food', 'services', 'events'].includes(value.presentation_model);
const image = value => value === null || (uuid(value?.id) &&
  Object.keys(value).length === 3 && ['image/jpeg', 'image/png', 'image/webp'].includes(value.content_type) &&
  value.path === '/functions/v1/commercial-images-v1/public/' + value.id);
const profileImages = value => value === null || (value && Object.keys(value).length === 2 &&
  image(value.logo) && image(value.cover) && (value.logo !== null || value.cover !== null));
const target = value => uuid(value?.id) && string(value.title) && image(value.media);
const offer = value => target(value) && uuid(value.listing_id) && ['product', 'service'].includes(value.kind) &&
  named(value.advertiser) && (value.location === null || named(value.location)) &&
  integer(value.normal_price_cents) && integer(value.effective_price_cents) &&
  integer(value.discount_percent) && timestamp(value.valid_until);
const event = value => target(value) && timestamp(value.starts_at) && timestamp(value.ends_at) &&
  (value.venue_name === null || string(value.venue_name)) &&
  (value.venue_address === null || string(value.venue_address)) &&
  ['free', 'paid', 'unknown'].includes(value.admission_type) &&
  (value.admission_price_cents === null || integer(value.admission_price_cents));

function isCategoriesV1(value) {
  return timestamp(value?.meta?.server_time) && list(value.items, 100, item =>
    category(item) && list(item.subcategories, 500, sub =>
      named(sub) && sub.category_id === item.id && string(sub.slug) && integer(sub.display_order)));
}

function isHomeV1(value) {
  return isCityPageV1({ items: [value?.city], page_info: { has_more: false, next_cursor: null }, meta: value?.meta }) &&
    list(value.categories, 5, category) && list(value.offers, 4, offer) &&
    list(value.upcoming_events, 3, event) &&
    list(value.editorial_highlights, 4, highlight => {
      if (!uuid(highlight?.id) || !integer(highlight.display_order)) return false;
      if (highlight.kind === 'profile') return named(highlight.target) && profileImages(highlight.target.media);
      if (highlight.kind === 'promotion') return offer(highlight.target);
      if (highlight.kind === 'event') return event(highlight.target);
      return ['product_listing', 'service_listing', 'coupon'].includes(highlight.kind) && target(highlight.target);
    });
}

const segments = ['products', 'businesses', 'services', 'offers', 'coupons', 'events'];
const nullable = (value, validate) => value === null || validate(value);
const cents = value => integer(value) && value >= 0;
const fields = (value, keys) => Object.keys(value).length === keys.length &&
  keys.every(key => Object.hasOwn(value, key));
const baseCardKeys = ['id', 'city_id', 'title', 'segment', 'advertiser', 'classifications', 'price_cents', 'media'];
const listingPrices = ['normal_price_cents', 'promotion_id'];
const segmentKeys = {
  businesses: [],
  products: [...listingPrices, 'catalog_product_id', 'brand', 'model', 'variant', 'quantity', 'unit'],
  services: [...listingPrices, 'pricing_type', 'attendance', 'description'],
  offers: ['listing_id', 'listing_kind', 'normal_price_cents', 'discount_percent', 'valid_until'],
  coupons: ['name', 'valid_until'],
  events: ['starts_at', 'ends_at', 'venue_name', 'admission_type'],
};
const categoryWithSubs = value => category(value) && list(value.subcategories, 500, sub =>
  named(sub) && sub.category_id === value.id && string(sub.slug) && integer(sub.display_order));

function catalogCard(value, segment, city, extra = []) {
  if (!uuid(value?.id) || !string(value.title) ||
      !(segment === 'businesses' ? profileImages(value.media) : image(value.media)) || value.segment !== segment || value.city_id !== city ||
      !fields(value, [...baseCardKeys, ...segmentKeys[segment], ...extra]) ||
      !named(value.advertiser) || !fields(value.advertiser, ['id', 'name']) ||
      !nullable(value.price_cents, cents) || !Array.isArray(value.classifications) ||
      !value.classifications.length || !value.classifications.every(link => uuid(link?.category_id) &&
        nullable(link.subcategory_id, uuid) && fields(link, ['category_id', 'subcategory_id']))) return false;
  if (segment === 'businesses') return value.id === value.advertiser.id && value.price_cents === null;
  if (segment === 'offers') return uuid(value.listing_id) && ['product', 'service'].includes(value.listing_kind) &&
    cents(value.price_cents) && cents(value.normal_price_cents) && integer(value.discount_percent) && timestamp(value.valid_until);
  if (segment === 'coupons') return string(value.name) && timestamp(value.valid_until) && value.price_cents === null;
  if (segment === 'events') return timestamp(value.starts_at) && timestamp(value.ends_at) &&
    nullable(value.venue_name, string) && ['free', 'paid', 'unknown'].includes(value.admission_type);
  if (!nullable(value.normal_price_cents, cents) || !nullable(value.promotion_id, uuid)) return false;
  if (segment === 'products') return cents(value.price_cents) && nullable(value.catalog_product_id, uuid) &&
    ['brand', 'model', 'variant', 'unit'].every(key => nullable(value[key], string)) &&
    nullable(value.quantity, quantity => Number.isFinite(quantity) && quantity > 0);
  return ['fixed', 'from', 'quote'].includes(value.pricing_type) && string(value.description) &&
    Array.isArray(value.attendance) && value.attendance.every(mode => ['onsite', 'home', 'remote'].includes(mode));
}

function isCatalogResultV1(value) {
  if (!timestamp(value?.meta?.server_time) || !uuid(value.city_id) ||
      !nullable(value.category, categoryWithSubs) || !value.groups ||
      typeof value.groups !== 'object' || Array.isArray(value.groups)) return false;
  const entries = Object.entries(value.groups);
  return entries.length > 0 && entries.every(([segment, group]) => segments.includes(segment) &&
    list(group?.items, entries.length === 1 ? 50 : 2, card => catalogCard(card, segment, value.city_id)) &&
    typeof group.page_info?.has_more === 'boolean' &&
    (group.page_info.has_more
      ? entries.length === 1 && string(group.page_info.next_cursor) &&
        /^[A-Za-z0-9+/=]{1,2048}$/.test(group.page_info.next_cursor)
      : group.page_info.next_cursor === null));
}

function isExploreV1(value) {
  return isCityPageV1({ items: [value?.city], page_info: { has_more: false, next_cursor: null }, meta: value?.meta }) &&
    list(value.categories, 100, categoryWithSubs) &&
    nullable(value.agenda, item => categoryWithSubs(item) && item.presentation_model === 'events' &&
      value.categories.some(entry => entry.id === item.id)) &&
    list(value.businesses, 4, card => catalogCard(card, 'businesses', value.city.id, ['category_name']) &&
      string(card.category_name));
}

module.exports = { isCityPageV1, isCategoriesV1, isHomeV1, isCatalogResultV1, isExploreV1 };
const exactNamed = value => named(value) && fields(value, ['id', 'name']);
const exact = (value, keys) => value !== null && typeof value === 'object' &&
  !Array.isArray(value) && fields(value, keys);
const every = (value, validate) => Array.isArray(value) && value.every(validate);
const meta = value => exact(value, ['server_time']) && timestamp(value.server_time);
const scope = value => uuid(value?.city_id) && meta(value.meta);
const optionalDemo = (value, keys) => Object.hasOwn(value ?? {}, 'is_demo')
  ? exact(value, [...keys, 'is_demo']) && value.is_demo === true
  : exact(value, keys);
const contact = value => optionalDemo(value, ['id', 'type', 'value', 'label', 'location_id']) && uuid(value.id) &&
  string(value.type) && string(value.value) && nullable(value.label, string) && nullable(value.location_id, uuid);
const addressKeys = ['street', 'number', 'complement', 'neighborhood', 'postal_code'];
const address = value => exact(value, addressKeys) && addressKeys.every(key => nullable(value[key], string));
const classification = link => exact(link, ['category_id', 'subcategory_id']) &&
  uuid(link.category_id) && nullable(link.subcategory_id, uuid);
const pageKeys = ['city_id', 'items', 'page_info', 'meta'];
const cursor = value => string(value) && /^[A-Za-z0-9+/=]{1,2048}$/.test(value);
const scopePage = (value, extra, validate) => scope(value) && exact(value, [...pageKeys, ...extra]) &&
  exact(value.page_info, ['has_more', 'next_cursor']) && typeof value.page_info.has_more === 'boolean' &&
  (value.page_info.has_more ? cursor(value.page_info.next_cursor) : value.page_info.next_cursor === null) &&
  list(value.items, 50, validate);

function isPublicAdvertiserV1(value) {
  const hasSegments = Object.hasOwn(value ?? {}, 'available_segments');
  const extra = hasSegments ? ['available_segments'] : [];
  return scope(value) && named(value) && exact(value, ['id', 'city_id', 'name', 'slug', 'type',
    'description', 'media', 'classifications', 'cities', 'locations', 'contacts', 'meta', ...extra]) &&
    (!hasSegments || (list(value.available_segments, 5, segment =>
      segment !== 'businesses' && segments.includes(segment)) &&
      new Set(value.available_segments).size === value.available_segments.length)) &&
    string(value.slug) && string(value.description) && profileImages(value.media) &&
    ['company', 'autonomous', 'organizer'].includes(value.type) &&
    every(value.classifications, classification) &&
    every(value.cities, city => named(city) && exact(city, ['id', 'name', 'state', 'slug']) &&
      string(city.state) && string(city.slug)) && value.cities.some(city => city.id === value.city_id) &&
    every(value.locations, location => named(location) && exact(location, ['id', 'name', 'address']) &&
      nullable(location.address, address)) &&
    every(value.contacts, entry => contact(entry) &&
      (entry.location_id === null || value.locations.some(location => location.id === entry.location_id)));
}

const freshnessKeys = ['price_confirmed_at', 'price_current'];
const freshness = value => nullable(value.price_confirmed_at, timestamp) && typeof value.price_current === 'boolean' &&
  (!value.price_current || value.price_confirmed_at !== null);

function isAdvertiserContentV1(value) {
  const segment = value?.segment;
  const extra = segment === 'products' ? freshnessKeys : segment === 'coupons' ? ['conditions'] : [];
  return segments.includes(segment) && segment !== 'businesses' && uuid(value.advertiser_id) &&
    scopePage(value, ['advertiser_id', 'segment'], item =>
      catalogCard(item, segment, value.city_id, extra) && item.advertiser.id === value.advertiser_id &&
      (segment !== 'products' || freshness(item)) && (segment !== 'coupons' || string(item.conditions)));
}

const promotionPeriod = value => value.promotion_id === null
  ? value.promotion_ends_at === null
  : uuid(value.promotion_id) && timestamp(value.promotion_ends_at);

function listingDetail(value, segment, city, extra = []) {
  const product = segment === 'products';
  return catalogCard(value, segment, city, [
    'location', 'promotion_ends_at', ...(product ? ['description', ...freshnessKeys] : []), ...extra,
  ]) && string(value.description) && nullable(value.location, exactNamed) && promotionPeriod(value) &&
    (product ? freshness(value) : (value.pricing_type === 'quote') === (value.price_cents === null));
}

function listingResponse(value, segment) {
  return scope(value) && listingDetail(value, segment, value.city_id, ['contacts', 'meta']) &&
    every(value.contacts, entry => contact(entry) &&
      (entry.location_id === null || entry.location_id === value.location?.id));
}

const isServiceListingV1 = value => listingResponse(value, 'services');
const isProductListingV1 = value => listingResponse(value, 'products');
const identityKeys = ['id', 'name', 'brand', 'model', 'variant', 'quantity', 'unit', 'gtin', 'media'];
const identity = (value, extra = []) => named(value) && exact(value, [...identityKeys, ...extra]) && image(value.media) &&
  ['brand', 'model', 'variant', 'unit', 'gtin'].every(key => nullable(value[key], string)) &&
  nullable(value.quantity, quantity => Number.isFinite(quantity) && quantity > 0) &&
  (value.quantity === null) === (value.unit === null);

function isCatalogProductV1(value) {
  return identity(value?.product) && scopePage(value, ['product'], item =>
    listingDetail(item, 'products', value.city_id) && item.catalog_product_id === value.product.id);
}

const totalsKeys = ['establishment_count', 'minimum_cents', 'maximum_cents', 'potential_savings_cents'];
const totals = value => integer(value.establishment_count) && value.establishment_count >= 2 &&
  cents(value.minimum_cents) && value.minimum_cents > 0 && cents(value.maximum_cents) &&
  cents(value.potential_savings_cents) && value.maximum_cents - value.minimum_cents === value.potential_savings_cents;
const comparisonOfferKeys = ['listing_id', 'advertiser', 'location', 'normal_price_cents',
  'effective_price_cents', 'price_confirmed_at', 'promotion_id', 'promotion_ends_at', 'is_lowest', 'media'];

function isPriceComparisonV1(value) {
  if (!identity(value?.product) || typeof value.comparison_valid !== 'boolean' ||
      !scopePage(value, ['product', 'comparison_valid', ...totalsKeys], item =>
        exact(item, comparisonOfferKeys) && image(item.media) && uuid(item.listing_id) && exactNamed(item.advertiser) &&
        nullable(item.location, exactNamed) && cents(item.normal_price_cents) && cents(item.effective_price_cents) &&
        item.effective_price_cents >= value.minimum_cents && item.effective_price_cents <= value.maximum_cents &&
        timestamp(item.price_confirmed_at) && promotionPeriod(item) &&
        item.is_lowest === (item.effective_price_cents === value.minimum_cents))) return false;
  return value.comparison_valid ? totals(value) :
    [0, 1].includes(value.establishment_count) && value.items.length === 0 && !value.page_info.has_more &&
    totalsKeys.slice(1).every(key => value[key] === null);
}

const isComparableProductsV1 = value => scopePage(value, [], item => identity(item, totalsKeys) && totals(item));

Object.assign(module.exports, {
  isPublicAdvertiserV1, isAdvertiserContentV1, isServiceListingV1, isProductListingV1,
  isCatalogProductV1, isPriceComparisonV1, isComparableProductsV1,
});

const campaignFields = {
  offers: ['conditions', 'starts_at', 'location'],
  coupons: ['benefit_description', 'benefit_type', 'benefit_value', 'code', 'conditions', 'starts_at'],
  events: ['description', 'venue_address', 'admission_conditions'],
};
function campaignItem(value, segment, city, extra = []) {
  if (!catalogCard(value, segment, city, [...campaignFields[segment], ...extra])) return false;
  if (segment === 'events') {
    return string(value.description) && nullable(value.venue_address, string) &&
      nullable(value.admission_conditions, string) &&
      (value.admission_type === 'paid' ? cents(value.price_cents) && value.price_cents > 0 :
        value.price_cents === null || (value.admission_type === 'free' && value.price_cents === 0));
  }
  if (!timestamp(value.starts_at) || !string(value.conditions)) return false;
  if (segment === 'offers') {
    return nullable(value.location, exactNamed) && value.price_cents > 0 &&
      value.normal_price_cents > value.price_cents && value.discount_percent >= 0 && value.discount_percent < 100;
  }
  return string(value.benefit_description) && nullable(value.code, string) &&
    (value.benefit_type === 'descriptive' ? value.benefit_value === null :
      ['percentage', 'fixed'].includes(value.benefit_type) && integer(value.benefit_value) &&
      value.benefit_value > 0 && (value.benefit_type === 'fixed' || value.benefit_value <= 100));
}

const campaignPage = (value, segment) => scopePage(value, [], item => campaignItem(item, segment, value.city_id));
const campaignDetail = (value, segment) => scope(value) && campaignItem(value, segment, value.city_id, ['meta']);
const coordinate = (value, maximum) => Number.isFinite(value) && Math.abs(value) <= maximum;
const mapKeys = ['id', 'city_id', 'name', 'advertiser', 'classifications', 'address', 'latitude', 'longitude', 'media'];

Object.assign(module.exports, {
  isPublicOffersV1: value => campaignPage(value, 'offers'),
  isPublicPromotionV1: value => campaignDetail(value, 'offers'),
  isPublicCouponsV1: value => campaignPage(value, 'coupons'),
  isPublicCouponV1: value => campaignDetail(value, 'coupons'),
  isPublicEventsV1: value => campaignPage(value, 'events'),
  isPublicEventDetailV1: value => campaignDetail(value, 'events'),
  isPublicMapLocationsV1: value => scopePage(value, [], item => named(item) && optionalDemo(item, mapKeys) &&
    item.city_id === value.city_id && exactNamed(item.advertiser) && every(item.classifications, classification) &&
    address(item.address) && string(item.address.street) && item.address.street.trim() !== '' &&
    coordinate(item.latitude, 90) && coordinate(item.longitude, 180) && profileImages(item.media)),
});
