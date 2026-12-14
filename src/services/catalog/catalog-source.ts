import type { CatalogProduct, Category, City, Establishment, Listing } from '@/types';

export type OfferPreview = {
  id: string;
  title: string;
  priceInCents: number;
  discountPercent?: number;
  validUntil?: string;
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
  beautyOffers: readonly (OfferPreview & { rating: number })[];
  events: readonly { name: string; dateLabel: string; description: string }[];
};

export type CatalogSource = {
  listCities(): Promise<readonly City[]>;
  getCityCatalog(cityId: City['id']): Promise<CityCatalog | null>;
};
