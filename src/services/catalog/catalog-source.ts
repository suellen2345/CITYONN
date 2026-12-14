import type { CatalogProduct, Category, City, Establishment, Listing } from '@/types';
import type { AppIconName } from '@/components/app-icon';

export type OfferPreview = {
  id: string;
  title: string;
  priceInCents: number;
  discountPercent?: number;
  validUntil?: string;
};

export type CategoryPage = {
  category: Category;
  slug: string;
  banner: { title: string; description: string; icon: AppIconName };
  sectionTitle?: string;
  footer?: { title: string; description: string };
  offers: readonly (OfferPreview & { rating: number })[];
};

export type CityCatalog = {
  categories: readonly Category[];
  establishments: readonly Establishment[];
  products: readonly CatalogProduct[];
  listings: readonly Listing[];
  dailyOffers: readonly OfferPreview[];
  promotionalOffers: readonly OfferPreview[];
  priceHighlights: readonly OfferPreview[];
  trendingOffers: readonly OfferPreview[];
  categoryPages: readonly CategoryPage[];
  events: readonly { name: string; dateLabel: string; description: string }[];
};

export type CatalogSource = {
  listCities(): Promise<readonly City[]>;
  getCityCatalog(cityId: City['id']): Promise<CityCatalog | null>;
};
