import type { City } from '@/types';

import type { CatalogSource, CityCatalog } from './catalog-source';
import { MOCK_CATEGORY_PAGES } from './category-pages';

const PASSOS: City = { id: 'passos-mg', name: 'Passos', state: 'MG' };

const PASSOS_CATALOG: CityCatalog = {
  categories: MOCK_CATEGORY_PAGES.map(({ category }) => category),
  establishments: [
    { id: 'atacadao', cityId: PASSOS.id, name: 'Atacadão' },
    { id: 'carrefour', cityId: PASSOS.id, name: 'Carrefour' },
    { id: 'extra', cityId: PASSOS.id, name: 'Extra' },
    { id: 'bella-style', cityId: PASSOS.id, name: 'Salão Bella Style' },
    { id: 'espaco-da-beleza', cityId: PASSOS.id, name: 'Espaço da Beleza' },
    { id: 'studio-estetica', cityId: PASSOS.id, name: 'Studio Estética' },
  ],
  products: [{ id: 'rice-5kg', name: 'Arroz 5kg' }],
  listings: [
    {
      id: 'rice-atacadao',
      establishmentId: 'atacadao',
      catalogProductId: 'rice-5kg',
      name: 'Arroz 5kg',
      normalizedName: 'arroz 5kg',
      priceInCents: 2290,
      active: true,
    },
    {
      id: 'rice-carrefour',
      establishmentId: 'carrefour',
      catalogProductId: 'rice-5kg',
      name: 'Arroz 5kg',
      normalizedName: 'arroz 5kg',
      priceInCents: 2490,
      active: true,
    },
    {
      id: 'rice-extra',
      establishmentId: 'extra',
      catalogProductId: 'rice-5kg',
      name: 'Arroz 5kg',
      normalizedName: 'arroz 5kg',
      priceInCents: 2650,
      active: true,
    },
  ],
  dailyOffers: [
    { id: 'daily-pizza', title: 'Pizza', priceInCents: 2990 },
    { id: 'daily-burger', title: 'Hambúrguer', priceInCents: 1990 },
    { id: 'daily-soda', title: 'Refrigerante', priceInCents: 699 },
  ],
  promotionalOffers: [
    { id: 'large-pizza', title: 'Pizza Grande', priceInCents: 2290, discountPercent: 50 },
    { id: 'burger', title: 'Hambúrguer', priceInCents: 2490, discountPercent: 40 },
    { id: 'smart-tv', title: 'Smart TV 55"', priceInCents: 199900, discountPercent: 45 },
  ],
  priceHighlights: [
    { id: 'detergent', title: 'Detergente', priceInCents: 299, discountPercent: 40 },
    { id: 'milk', title: 'Leite', priceInCents: 349, discountPercent: 35 },
  ],
  trendingOffers: [{ id: 'shampoo', title: 'Shampoo', priceInCents: 1490 }],
  categoryPages: MOCK_CATEGORY_PAGES,
  events: [
    {
      id: 'dourada-fg',
      name: 'Dourada FG',
      dateLabel: 'Dia 05 de Dezembro',
      description: 'Show ao vivo!',
    },
  ],
};

export const launchCatalogData = { city: PASSOS, catalog: PASSOS_CATALOG } as const;

export const mockCatalog: CatalogSource = {
  async listCities() {
    return [PASSOS];
  },
  async getCityCatalog(cityId) {
    return cityId === PASSOS.id ? PASSOS_CATALOG : null;
  },
};
