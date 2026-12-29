import { PASSOS_COMMERCIAL_BOUNDS } from '@/constants/commercial-geography';
import type { BusinessProfile, Listing, Period, Publication } from '@/types';

import { categories, subcategories } from './category-pages';
import type { CatalogRecords } from './catalog-source';

const DAY = 86_400_000;
export const PASSOS = {
  id: 'passos-mg',
  name: 'Passos',
  state: 'MG',
  timezone: 'America/Sao_Paulo',
  geography: {
    center: { latitude: -20.72, longitude: -46.61 },
    viewport: { latitudeDelta: 0.12, longitudeDelta: 0.14 },
    bounds: PASSOS_COMMERCIAL_BOUNDS,
  },
  enabled: true,
};

export function createDemoRecords(epoch: number): CatalogRecords {
  const at = (days: number) => new Date(epoch + days * DAY).toISOString();
  const period = (start: number, end: number): Period => ({ startsAt: at(start), endsAt: at(end) });
  const profiles = [
    ['atacadao', 'Mercado Santa Clara', 'supermarkets', 'company', 'approved'],
    ['carrefour', 'Supermercado do Vale', 'supermarkets', 'company', 'approved'],
    ['extra', 'Mercearia Horizonte', 'supermarkets', 'company', 'approved'],
    ['restaurant-panelinha', 'Restaurante Panelinha', 'restaurants', 'company', 'approved'],
    ['electronics-ponto', 'Ponto Digital', 'electronics', 'company', 'approved'],
    ['bella-style', 'Salão Bella Style', 'beauty', 'company', 'approved'],
    ['service-rapido', 'Conserto Rápido', 'services', 'professional', 'approved'],
    ['events-luz', 'Luz de Festa', 'events', 'organizer', 'approved'],
    ['review-demo', 'Comércio em análise', 'stores', 'company', 'review'],
    ['changes-demo', 'Comércio em correção', 'stores', 'company', 'changes-requested'],
    ['suspended-demo', 'Comércio suspenso', 'stores', 'company', 'suspended'],
    ['store-vitrine', 'Vitrine das Utilidades', 'stores', 'company', 'approved'],
    ['store-nova', 'Loja Nova Estação', 'stores', 'company', 'approved'],
    ['pharmacy-jardim', 'Farmácia Jardim', 'pharmacies', 'company', 'approved'],
    ['pharmacy-boa', 'Drogaria Boa Praça', 'pharmacies', 'company', 'approved'],
    ['restaurant-praca', 'Bistrô da Praça', 'restaurants', 'company', 'approved'],
    ['pet-quintal', 'Pet Quintal', 'pet-shops', 'company', 'approved'],
    ['pet-pata', 'Pata e Companhia', 'pet-shops', 'company', 'approved'],
    ['construction-base', 'Casa da Obra', 'construction', 'company', 'approved'],
    ['construction-prumo', 'Depósito Prumo', 'construction', 'company', 'approved'],
    ['fashion-rua', 'Moda da Rua', 'fashion', 'company', 'approved'],
    ['fashion-linha', 'Linha Urbana', 'fashion', 'company', 'approved'],
    ['electronics-conecta', 'Conecta Passos', 'electronics', 'company', 'approved'],
    ['furniture-madeira', 'Madeira & Casa', 'furniture', 'company', 'approved'],
    ['furniture-canto', 'Canto Móveis', 'furniture', 'company', 'approved'],
    ['events-cenario', 'Cenário Festivo', 'events', 'organizer', 'approved'],
  ] as const;
  const publication = (id: string, establishmentId: string, categoryId: string): Publication => ({
    id,
    establishmentId,
    categoryId,
    status: 'published',
    moderated: false,
  });
  const rice = { id: 'rice-5kg', name: 'Arroz 5kg', brand: 'Marca A', quantity: 5, unit: 'kg' };
  const tv = {
    id: 'tv-55',
    name: 'Smart TV 55 polegadas',
    brand: 'Marca B',
    model: 'Demo 55',
    quantity: 1,
    unit: 'un',
  };
  const listing = (id: string, store: string, priceInCents: number, age: number): Listing => ({
    ...publication(id, store, 'supermarkets'),
    name: rice.name,
    identity: { brand: rice.brand, quantity: rice.quantity, unit: rice.unit },
    catalogLink: { productId: rice.id, confirmed: true },
    priceInCents,
    priceConfirmedAt: at(-age),
    media: { id: rice.id },
  });
  const food = (id: string, name: string, priceInCents: number, mediaId: string): Listing => ({
    ...publication(id, 'restaurant-panelinha', 'restaurants'),
    name,
    priceInCents,
    priceConfirmedAt: at(-2),
    identity: { brand: 'Panelinha', quantity: 1, unit: 'un' },
    media: { id: mediaId },
  });
  return {
    cities: [PASSOS],
    categories,
    subcategories,
    profiles: profiles.map(([id, name, , kind, status]): BusinessProfile => ({
      id,
      name,
      kind,
      status,
      cityId: PASSOS.id,
      ownerId: 'demo-' + id,
    })),
    classifications: [
      ...profiles.map(([businessId, , categoryId]) => ({ businessId, categoryId })),
      { businessId: 'restaurant-panelinha', categoryId: 'events' },
    ],
    contacts: profiles
      .filter(([, , , , status]) => status === 'approved')
      .map(([businessId]) => ({
        businessId,
        kind: 'website',
        value: 'https://' + businessId + '.example.invalid',
        demo: true,
        public: true,
      })),
    locations: [
      {
        id: 'atacadao-passos',
        businessId: 'atacadao',
        address: 'Endereço fictício para demonstração',
        cityId: PASSOS.id,
        demo: true,
        latitude: -20.72,
        longitude: -46.61,
        public: true,
        confirmed: true,
      },
    ],
    products: [rice, tv],
    listings: [
      listing('rice-atacadao', 'atacadao', 2490, 2),
      listing('rice-carrefour', 'carrefour', 2290, 4),
      listing('rice-extra', 'extra', 1990, 31),
      {
        ...listing('rice-unconfirmed', 'extra', 1790, 1),
        catalogLink: { productId: rice.id, confirmed: false },
      },
      {
        ...listing('rice-other', 'extra', 1690, 1),
        identity: { brand: 'Marca C', quantity: 5, unit: 'kg' },
        catalogLink: undefined,
      },
      { ...listing('rice-draft', 'extra', 1500, 1), status: 'draft' },
      { ...listing('rice-hidden', 'extra', 1500, 1), moderated: true },
      food('pizza', 'Pizza Grande', 4580, 'large-pizza'),
      food('hamburger', 'Hambúrguer', 4150, 'burger'),
      {
        ...publication('tv-demo', 'electronics-ponto', 'electronics'),
        name: tv.name,
        identity: tv,
        catalogLink: { productId: tv.id, confirmed: true },
        priceInCents: 299900,
        priceConfirmedAt: at(-3),
        media: { id: 'smart-tv' },
      },
    ],
    services: [
      {
        ...publication('repair-demo', 'service-rapido', 'services'),
        name: 'Conserto',
        priceMode: 'from',
        priceInCents: 6500,
      },
      {
        ...publication('hair-demo', 'bella-style', 'beauty'),
        name: 'Corte',
        priceMode: 'fixed',
        priceInCents: 5000,
      },
    ],
    promotions: [
      {
        ...publication('rice-promo', 'atacadao', 'supermarkets'),
        ...period(-1, 3),
        target: { kind: 'product', id: 'rice-atacadao' },
        priceInCents: 2290,
        conditions: 'Demonstração',
      },
      {
        ...publication('large-pizza', 'restaurant-panelinha', 'restaurants'),
        ...period(-1, 2),
        target: { kind: 'product', id: 'pizza' },
        priceInCents: 2290,
        conditions: 'Demonstração',
      },
      {
        ...publication('burger', 'restaurant-panelinha', 'restaurants'),
        ...period(-1, 3),
        target: { kind: 'product', id: 'hamburger' },
        priceInCents: 2490,
        conditions: 'Demonstração',
      },
      {
        ...publication('pizza-future', 'restaurant-panelinha', 'restaurants'),
        ...period(4, 7),
        target: { kind: 'product', id: 'pizza' },
        priceInCents: 1990,
        conditions: 'Demonstração',
      },
      {
        ...publication('pizza-expired', 'restaurant-panelinha', 'restaurants'),
        ...period(-5, -2),
        target: { kind: 'product', id: 'pizza' },
        priceInCents: 2490,
        conditions: 'Demonstração',
      },
    ],
    coupons: [
      {
        ...publication('coupon-demo', 'restaurant-panelinha', 'restaurants'),
        ...period(-1, 5),
        name: 'Cupom de demonstração',
        demo: true,
        benefit: '10% de desconto',
        conditions: 'Exemplo fictício, sem resgate.',
      },
      {
        ...publication('coupon-expired', 'restaurant-panelinha', 'restaurants'),
        ...period(-5, -1),
        name: 'Cupom encerrado',
        benefit: '5% de desconto',
        conditions: 'Demonstração',
      },
    ],
    events: [
      {
        ...publication('dourada-fg', 'events-luz', 'events'),
        ...period(2, 3),
        name: 'Dourada FG',
        description: 'Show fictício de demonstração.',
        venue: 'Local fictício',
        cancelled: false,
        media: { id: 'concert' },
      },
      {
        ...publication('event-ended', 'events-luz', 'events'),
        ...period(-4, -3),
        name: 'Evento encerrado',
        description: 'Demonstração',
        venue: 'Local fictício',
        cancelled: false,
      },
    ],
    features: [
      {
        id: 'feature-demo',
        cityId: PASSOS.id,
        enabled: true,
        order: 0,
        ...period(-1, 2),
        target: { kind: 'promotion', id: 'large-pizza' },
      },
      {
        id: 'feature-hidden',
        cityId: PASSOS.id,
        enabled: true,
        order: 1,
        ...period(-1, 2),
        target: { kind: 'profile', id: 'suspended-demo' },
      },
    ],
  };
}
