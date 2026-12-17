import type {
  BusinessCategory,
  BusinessContact,
  BusinessLocation,
  BusinessProfile,
  CatalogCategory,
  CatalogEventRecord,
  CatalogProduct,
  City,
  Coupon,
  EditorialFeature,
  Listing,
  Promotion,
  ServiceListing,
  Subcategory,
} from '@/types';

export type CatalogRecords = {
  cities: readonly City[];
  categories: readonly CatalogCategory[];
  subcategories: readonly Subcategory[];
  profiles: readonly BusinessProfile[];
  classifications: readonly BusinessCategory[];
  contacts: readonly BusinessContact[];
  locations: readonly BusinessLocation[];
  products: readonly CatalogProduct[];
  listings: readonly Listing[];
  services: readonly ServiceListing[];
  promotions: readonly Promotion[];
  coupons: readonly Coupon[];
  events: readonly CatalogEventRecord[];
  features: readonly EditorialFeature[];
};

export type OfferPreview = {
  id: string;
  title: string;
  priceInCents: number;
  discountPercent: number;
  previousPriceInCents: number;
  advertiserName: string;
  advertiserId?: string;
  target?: Promotion['target'];
  validUntil: string;
  startsAt?: string;
  conditions?: string;
  description?: string;
  categoryId: string;
  subcategoryId?: string;
  mediaId?: string;
};
export type CategoryCompany = Pick<BusinessProfile, 'id' | 'name'>;
export type CategoryService = CategoryCompany & {
  kind: 'professional' | 'company';
  service: { priceInCents?: number; name: string };
};
export type CatalogEvent = CatalogEventRecord & { dateLabel: string };

// Projeção temporária para as rotas e os componentes existentes.
export type CategoryPage = {
  category: CatalogCategory;
  slug: string;
  banner: { title: string; description: string };
} & (
  | { variant: 'companies'; companies: readonly CategoryCompany[] }
  | { variant: 'services'; services: readonly CategoryService[] }
  | { variant: 'events' }
);

export type CityCatalog = {
  projectedAt: number;
  city: City;
  categories: readonly CatalogCategory[];
  subcategories: readonly Subcategory[];
  establishments: readonly (CategoryCompany &
    Pick<
      BusinessProfile,
      'kind' | 'media' | 'description' | 'cover' | 'serviceArea' | 'hours' | 'attendance'
    >)[];
  contacts: readonly BusinessContact[];
  classifications: readonly BusinessCategory[];
  mapLocations: readonly BusinessLocation[];
  products: readonly CatalogProduct[];
  listings: readonly (Listing & { effectivePriceInCents: number; stale: boolean })[];
  services: readonly (ServiceListing & { effectivePriceInCents?: number })[];
  dailyOffers: readonly OfferPreview[];
  promotionalOffers: readonly OfferPreview[];
  priceHighlights: readonly OfferPreview[];
  trendingOffers: readonly OfferPreview[];
  categoryPages: readonly CategoryPage[];
  events: readonly CatalogEvent[];
  upcomingEvents: readonly CatalogEvent[];
  coupons: readonly Coupon[];
  features: readonly EditorialFeature[];
};

export type CatalogSource = {
  listCities(): Promise<readonly City[]>;
  getCityCatalog(cityId: City['id']): Promise<CityCatalog | null>;
};
