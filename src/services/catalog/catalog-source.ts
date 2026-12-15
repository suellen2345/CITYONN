import type { CatalogProduct, Category, City, Establishment, Listing } from '@/types';
import type { AppIconName } from '@/components/app-icon';

export type OfferPreview = {
  id: string;
  title: string;
  priceInCents: number;
  discountPercent?: number;
  validUntil?: string;
};

export type CategoryCompany = Pick<Establishment, 'id' | 'name'>;

export type CategoryService = CategoryCompany & {
  kind: 'professional' | 'company';
  service: { priceInCents: number; rating?: number };
};

export type CatalogEvent = { id: string; name: string; dateLabel: string; description: string };

type CategoryPageBase = {
  category: Category;
  slug: string;
  banner: { title: string; description: string; icon: AppIconName };
};

export type CategoryPage = CategoryPageBase &
  (
    | {
        variant: 'companies';
        companies: readonly CategoryCompany[];
        offerIds?: readonly OfferPreview['id'][];
      }
    | {
        variant: 'services';
        services: readonly CategoryService[];
        sectionTitle?: string;
        footer?: { title: string; description: string };
      }
    | { variant: 'events'; companies: readonly CategoryCompany[] }
  );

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
  events: readonly CatalogEvent[];
};

export type CatalogSource = {
  listCities(): Promise<readonly City[]>;
  getCityCatalog(cityId: City['id']): Promise<CityCatalog | null>;
};
