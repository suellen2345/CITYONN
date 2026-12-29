/** Public transport DTOs; these are not database row types. */
export type PublicCityV1 = {
  id: string;
  name: string;
  state: string;
  country_code: string;
  slug: string;
  timezone: string;
  center_latitude: number;
  center_longitude: number;
};

export type PublicSubcategoryV1 = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  display_order: number;
};

export type PublicCategoryV1 = {
  id: string;
  name: string;
  slug: string;
  icon_key: string;
  presentation_model: 'commerce' | 'food' | 'services' | 'events';
  display_order: number;
  subcategories: PublicSubcategoryV1[];
};

export type PublicPageV1<T> = {
  items: T[];
  page_info: { has_more: boolean; next_cursor: string | null };
  meta: { server_time: string };
};

export type PublicHomeCategoryV1 = Omit<PublicCategoryV1, 'subcategories'>;
export type PublicCategoriesV1 = {
  items: PublicCategoryV1[];
  meta: PublicPageV1<never>['meta'];
};

export type CommercialImageV1 = { id: string; content_type: 'image/jpeg' | 'image/png' | 'image/webp'; path: string };
export type CommercialProfileImagesV1 = { logo: CommercialImageV1 | null; cover: CommercialImageV1 | null };

type NamedReference = { id: string; name: string };
export type PublicOfferV1 = {
  id: string;
  listing_id: string;
  kind: 'product' | 'service';
  title: string;
  advertiser: NamedReference;
  location: NamedReference | null;
  normal_price_cents: number;
  effective_price_cents: number;
  discount_percent: number;
  valid_until: string;
  media: CommercialImageV1 | null;
};
export type PublicEventV1 = {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string;
  venue_name: string | null;
  venue_address: string | null;
  admission_type: 'free' | 'paid' | 'unknown';
  admission_price_cents: number | null;
  media: CommercialImageV1 | null;
};
export type PublicHighlightV1 = { id: string; display_order: number } & (
  | { kind: 'profile'; target: NamedReference & { media: CommercialProfileImagesV1 | null } }
  | { kind: 'promotion'; target: PublicOfferV1 }
  | { kind: 'event'; target: PublicEventV1 }
  | { kind: 'product_listing' | 'service_listing' | 'coupon'; target: { id: string; title: string; media: CommercialImageV1 | null } }
);
export type PublicHomeV1 = {
  city: PublicCityV1;
  categories: PublicHomeCategoryV1[];
  offers: PublicOfferV1[];
  editorial_highlights: PublicHighlightV1[];
  upcoming_events: PublicEventV1[];
  meta: PublicPageV1<never>['meta'];
};

export type PublicSearchSegmentV1 = 'products' | 'businesses' | 'services' | 'offers' | 'coupons' | 'events';
export type PublicAttendanceV1 = 'onsite' | 'home' | 'remote';
export type PublicPricingTypeV1 = 'fixed' | 'from' | 'quote';
type CatalogCardBase = {
  id: string;
  city_id: string;
  title: string;
  advertiser: NamedReference;
  classifications: { category_id: string; subcategory_id: string | null }[];
  price_cents: number | null;
};
type ListingPrices = { normal_price_cents: number | null; promotion_id: string | null };
export type PublicCatalogCardV1 = CatalogCardBase & (
  | { segment: 'businesses'; media: CommercialProfileImagesV1 | null }
  | (PublicationCardV1 & { media: CommercialImageV1 | null })
);
type PublicationCardV1 = (
  | ({ segment: 'products'; catalog_product_id: string | null; brand: string | null;
       model: string | null; variant: string | null; quantity: number | null; unit: string | null } & ListingPrices)
  | ({ segment: 'services'; pricing_type: PublicPricingTypeV1;
       attendance: PublicAttendanceV1[]; description: string } & ListingPrices)
  | { segment: 'offers'; listing_id: string; listing_kind: 'product' | 'service';
      normal_price_cents: number; discount_percent: number; valid_until: string }
  | { segment: 'coupons'; name: string; valid_until: string }
  | { segment: 'events'; starts_at: string; ends_at: string; venue_name: string | null;
      admission_type: PublicEventV1['admission_type'] }
);
export type PublicCatalogResultV1 = {
  city_id: string;
  category: PublicCategoryV1 | null;
  groups: Partial<Record<PublicSearchSegmentV1, Omit<PublicPageV1<PublicCatalogCardV1>, 'meta'>>>;
  meta: PublicPageV1<never>['meta'];
};
export type PublicExploreV1 = {
  city: PublicCityV1;
  categories: PublicCategoryV1[];
  agenda: PublicCategoryV1 | null;
  businesses: (Extract<PublicCatalogCardV1, { segment: 'businesses' }> & { category_name: string })[];
  meta: PublicPageV1<never>['meta'];
};
export type PublicSearchParamsV1 = {
  p_city_id: string;
  p_term: string;
  p_segment?: PublicSearchSegmentV1 | 'all';
  p_category_slug?: string;
  p_subcategory_ids?: string[];
  p_order?: 'relevance' | 'validity' | 'date';
  p_limit?: number;
  p_cursor?: string;
};
export type PublicCategoryContentParamsV1 = Omit<PublicSearchParamsV1, 'p_category_slug' | 'p_term' | 'p_order' | 'p_segment'> & {
  p_category_slug: string;
  p_term?: string;
  p_order?: 'relevance' | 'validity' | 'date' | 'price';
  p_segment?: Exclude<PublicSearchSegmentV1, 'coupons'> | 'all';
  p_advertiser_id?: string;
  p_min_price_cents?: number;
  p_max_price_cents?: number;
  p_only_offers?: boolean;
  p_pricing_type?: PublicPricingTypeV1;
  p_attendance?: PublicAttendanceV1;
  p_event_period?: 'upcoming' | 'today' | 'weekend' | 'week';
  p_free_only?: boolean;
};
type PublicMetaV1 = Pick<PublicPageV1<never>, 'meta'>;
type PublicCityScopeV1 = { city_id: string };
type PublicClassificationsV1 = CatalogCardBase['classifications'];
type PublicContactV1 = {
  is_demo?: true;
  id: string;
  type: string;
  value: string;
  label: string | null;
  location_id: string | null;
};
type PublicAddressV1 = {
  street: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  postal_code: string | null;
};
export type PublicAdvertiserV1 = NamedReference & PublicCityScopeV1 & PublicMetaV1 & {
  slug: string;
  type: 'company' | 'autonomous' | 'organizer';
  description: string;
  media: CommercialProfileImagesV1 | null;
  classifications: PublicClassificationsV1;
  cities: (NamedReference & { state: string; slug: string })[];
  locations: (NamedReference & { address: PublicAddressV1 | null })[];
  contacts: PublicContactV1[];
  available_segments?: PublicAdvertiserContentSegmentV1[];
};

type PublicProductFreshnessV1 = {
  price_confirmed_at: string | null;
  price_current: boolean;
};
export type PublicAdvertiserContentSegmentV1 = Exclude<PublicSearchSegmentV1, 'businesses'>;
type AdvertiserContentItem<S extends PublicAdvertiserContentSegmentV1> =
  Extract<PublicCatalogCardV1, { segment: S }> &
  (S extends 'products' ? PublicProductFreshnessV1 : S extends 'coupons' ? { conditions: string } : unknown);
export type PublicAdvertiserContentV1 = {
  [S in PublicAdvertiserContentSegmentV1]: PublicPageV1<AdvertiserContentItem<S>> & PublicCityScopeV1 & {
    advertiser_id: string;
    segment: S;
  }
}[PublicAdvertiserContentSegmentV1];

type PublicListingDetailsV1 = {
  description: string;
  location: NamedReference | null;
  promotion_ends_at: string | null;
};
type PublicProductListingItemV1 = AdvertiserContentItem<'products'> & PublicListingDetailsV1;
type PublicListingResponseV1 = PublicMetaV1 & { contacts: PublicContactV1[] };
export type PublicServiceListingV1 = AdvertiserContentItem<'services'> & PublicListingDetailsV1 & PublicListingResponseV1;
export type PublicProductListingV1 = PublicProductListingItemV1 & PublicListingResponseV1;

export type PublicCatalogIdentityV1 = NamedReference & {
  brand: string | null;
  model: string | null;
  variant: string | null;
  quantity: number | null;
  unit: string | null;
  gtin: string | null;
  media: CommercialImageV1 | null;
};
export type PublicCatalogProductV1 = PublicPageV1<PublicProductListingItemV1> & PublicCityScopeV1 & {
  product: PublicCatalogIdentityV1;
};

type ComparisonTotalsV1 = {
  establishment_count: number;
  minimum_cents: number;
  maximum_cents: number;
  potential_savings_cents: number;
};
type PublicComparisonOfferV1 = {
  listing_id: string;
  advertiser: NamedReference;
  location: NamedReference | null;
  normal_price_cents: number;
  effective_price_cents: number;
  price_confirmed_at: string;
  promotion_id: string | null;
  promotion_ends_at: string | null;
  is_lowest: boolean;
  media: CommercialImageV1 | null;
};
export type PublicPriceComparisonV1 = PublicPageV1<PublicComparisonOfferV1> & PublicCityScopeV1 & {
  product: PublicCatalogIdentityV1;
} & (
  | (ComparisonTotalsV1 & { comparison_valid: true })
  | { comparison_valid: false; establishment_count: 0 | 1; minimum_cents: null;
      maximum_cents: null; potential_savings_cents: null }
);
export type PublicComparableProductsV1 = PublicPageV1<PublicCatalogIdentityV1 & ComparisonTotalsV1> & PublicCityScopeV1;

type PublicCityParamsV1 = { p_city_id: string };
type PublicPageParamsV1 = { p_limit?: number; p_cursor?: string };
type PublicAdvertiserScopeV1 = PublicCityParamsV1 & { p_advertiser_id: string };
export type PublicAdvertiserParamsV1 = PublicAdvertiserScopeV1 & { p_include_segments?: true };
export type PublicAdvertiserContentParamsV1 = PublicAdvertiserScopeV1 & PublicPageParamsV1 & {
  p_segment: PublicAdvertiserContentSegmentV1;
  p_category_slug?: string;
};
export type PublicListingParamsV1 = PublicCityParamsV1 & { p_listing_id: string };
export type PublicCatalogProductParamsV1 = PublicCityParamsV1 & PublicPageParamsV1 & { p_catalog_product_id: string };
export type PublicComparableProductsParamsV1 = PublicCityParamsV1 & PublicPageParamsV1 & { p_term?: string };

export type PublicPromotionItemV1 = Extract<PublicCatalogCardV1, { segment: 'offers' }> & {
  conditions: string;
  starts_at: string;
  location: NamedReference | null;
};
export type PublicCouponItemV1 = Extract<PublicCatalogCardV1, { segment: 'coupons' }> & {
  benefit_description: string;
  code: string | null;
  conditions: string;
  starts_at: string;
} & (
  | { benefit_type: 'percentage' | 'fixed'; benefit_value: number }
  | { benefit_type: 'descriptive'; benefit_value: null }
);
export type PublicAgendaItemV1 = Extract<PublicCatalogCardV1, { segment: 'events' }> & {
  description: string;
  venue_address: string | null;
  admission_conditions: string | null;
};
export type PublicMapLocationV1 = NamedReference & PublicCityScopeV1 & {
  is_demo?: true;
  advertiser: NamedReference;
  classifications: PublicClassificationsV1;
  address: PublicAddressV1 & { street: string };
  latitude: number;
  longitude: number;
  media: CommercialProfileImagesV1 | null;
};
export type PublicPromotionV1 = PublicPromotionItemV1 & PublicMetaV1;
export type PublicCouponV1 = PublicCouponItemV1 & PublicMetaV1;
export type PublicEventDetailV1 = PublicAgendaItemV1 & PublicMetaV1;
export type PublicOffersV1 = PublicPageV1<PublicPromotionItemV1> & PublicCityScopeV1;
export type PublicCouponsV1 = PublicPageV1<PublicCouponItemV1> & PublicCityScopeV1;
export type PublicEventsV1 = PublicPageV1<PublicAgendaItemV1> & PublicCityScopeV1;
export type PublicMapLocationsV1 = PublicPageV1<PublicMapLocationV1> & PublicCityScopeV1;

type PublicClassifiedPageParamsV1 = PublicCityParamsV1 & PublicPageParamsV1 & {
  p_category_slug?: string;
  p_subcategory_ids?: string[];
};
export type PublicOffersParamsV1 = PublicClassifiedPageParamsV1 & {
  p_advertiser_id?: string;
  p_order?: 'validity' | 'price' | 'discount';
};
export type PublicCouponsParamsV1 = PublicClassifiedPageParamsV1 & { p_advertiser_id?: string };
export type PublicEventsParamsV1 = PublicClassifiedPageParamsV1 & {
  p_event_period?: NonNullable<PublicCategoryContentParamsV1['p_event_period']>;
  p_free_only?: boolean;
};
export type PublicMapLocationsParamsV1 = PublicClassifiedPageParamsV1 & { p_term?: string } & (
  | { p_south: number; p_west: number; p_north: number; p_east: number }
  | { p_south?: never; p_west?: never; p_north?: never; p_east?: never }
);
export type PublicPromotionParamsV1 = PublicCityParamsV1 & { p_promotion_id: string };
export type PublicCouponParamsV1 = PublicCityParamsV1 & { p_coupon_id: string };
export type PublicEventParamsV1 = PublicCityParamsV1 & { p_event_id: string };
