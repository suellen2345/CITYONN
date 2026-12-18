import type { BusinessCategory } from '@/types';

import type { CatalogRecords } from './catalog-source';
import { createDemoRecords, PASSOS } from './catalog-fixtures';
import { additionalContacts, newProfiles, profileDetails } from './demo-profiles';
import { menuRows, productRows } from './demo-products';
import { serviceRows, promotionRows, couponRows, eventRows } from './demo-publications';

export function createCommercialDemoRecords(epoch: number): CatalogRecords {
  const base = createDemoRecords(epoch);
  const at = (days: number) => new Date(epoch + days * 86_400_000).toISOString();
  const period = (start: number, end: number) => ({ startsAt: at(start), endsAt: at(end) });
  const publication = (id: string, establishmentId: string, categoryId: string, sub?: number) => ({
    id,
    establishmentId,
    categoryId,
    subcategoryId: sub === undefined ? undefined : categoryId + '-' + sub,
    status: 'published' as const,
    moderated: false,
  });
  const profiles = [
    ...base.profiles.map((profile) => ({ ...profile, ...profileDetails[profile.id] })),
    ...newProfiles.map(({ category: _category, subcategory: _subcategory, ...profile }) => ({
      ...profile,
      cityId: PASSOS.id,
      ownerId: 'demo-' + profile.id,
      status: 'approved' as const,
    })),
  ];
  const products = productRows.map(
    ([id, name, brand, quantity, unit, , , , mediaId, model, variant]) => ({
      id,
      name,
      brand,
      quantity,
      unit,
      model,
      variant,
      media: mediaId ? { id: mediaId } : undefined,
    }),
  );
  const listings = [
    ...base.listings,
    ...productRows.flatMap(
      ([id, name, brand, quantity, unit, category, sub, stores, mediaId, model, variant]) =>
        stores.map(([store, priceInCents]) => ({
          ...publication(id + '-' + store, store, category, sub),
          name,
          identity: { brand, quantity, unit, model, variant },
          catalogLink: { productId: id, confirmed: true },
          priceInCents,
          priceConfirmedAt: at(id === 'stool' ? -33 : -2),
          media: mediaId ? { id: mediaId } : undefined,
        })),
    ),
    ...menuRows.map(([id, store, name, priceInCents, sub]) => ({
      ...publication(id, store, 'restaurants', sub),
      name,
      priceInCents,
      priceConfirmedAt: at(-1),
      identity: {
        brand: profiles.find((profile) => profile.id === store)!.name,
        quantity: 1,
        unit: 'porção',
      },
    })),
  ];
  const services = [
    ...base.services,
    ...serviceRows.map(
      ([id, store, category, sub, name, priceMode, priceInCents, mode, description, mediaId]) => ({
        ...publication(id, store, category, sub),
        name,
        priceMode,
        priceInCents,
        attendance: [mode],
        description,
        serviceArea: profiles.find((profile) => profile.id === store)?.serviceArea,
        media: mediaId ? { id: mediaId } : undefined,
      }),
    ),
  ];
  const promotions = [
    ...base.promotions,
    ...promotionRows.map(([id, kind, listingId, priceInCents, start, end, conditions, stopped]) => {
      const target = (kind === 'product' ? listings : services).find(
        (item) => item.id === listingId,
      );
      if (!target) throw new Error('Anúncio demonstrativo ausente: ' + listingId);
      return {
        ...publication(id, target.establishmentId, target.categoryId),
        subcategoryId: target.subcategoryId,
        ...period(start, end),
        target: { kind, id: listingId },
        priceInCents,
        conditions,
        endedAt: stopped === undefined ? undefined : at(stopped),
      };
    }),
  ];
  const events = [
    ...base.events,
    ...eventRows.map(
      ([id, store, sub, name, description, venue, start, end, access, priceInCents, mediaId]) => ({
        ...publication(id, store, 'events', sub),
        ...period(start, end),
        name,
        description,
        venue: venue + ' · local fictício',
        publicAddress: 'Espaço demonstrativo em Passos–MG',
        access,
        priceInCents,
        cancelled: false,
        media: mediaId ? { id: mediaId } : undefined,
      }),
    ),
  ];
  const allPublications = [...listings, ...services, ...promotions, ...events];
  const affiliations = allPublications.flatMap(
    ({ establishmentId: businessId, categoryId, subcategoryId }) =>
      subcategoryId ? [{ businessId, categoryId, subcategoryId }] : [],
  );
  const classifications: readonly BusinessCategory[] = [
    ...base.classifications,
    ...newProfiles.map(({ id: businessId, category: categoryId }) => ({ businessId, categoryId })),
    ...newProfiles.map(({ id: businessId, category: categoryId, subcategory }) => ({
      businessId,
      categoryId,
      subcategoryId: categoryId + '-' + subcategory,
    })),
    ...affiliations,
  ];
  return {
    ...base,
    profiles,
    classifications: Array.from(
      new Map(
        classifications.map((value) => [
          [value.businessId, value.categoryId, value.subcategoryId].join('/'),
          value,
        ]),
      ).values(),
    ),
    contacts: [
      ...base.contacts,
      ...additionalContacts,
      ...newProfiles.map(({ id }) => ({
        businessId: id,
        kind: 'website' as const,
        public: true,
        demo: true,
        value: 'https://' + id + '.example.invalid',
      })),
    ],
    locations: [
      ...base.locations,
      ...[
        ['carrefour', 'Travessa da Maquete, lote B', -20.721, -46.607],
        ['restaurant-panelinha', 'Largo de Papel, quiosque A', -20.717, -46.605],
        ['mercado-ipe', 'Galeria do Protótipo, box 4', -20.719, -46.613],
        ['events-cenario', 'Pavilhão de Giz, portão C', -20.724, -46.609],
      ].map(([businessId, address, latitude, longitude]) => ({
        id: businessId + '-passos',
        businessId: String(businessId),
        address: String(address) + ' · endereço fictício',
        cityId: PASSOS.id,
        demo: true,
        latitude: Number(latitude),
        longitude: Number(longitude),
        confirmed: true,
        public: true,
      })),
    ],
    products: [...base.products, ...products],
    listings,
    services,
    promotions,
    events,
    coupons: [
      ...base.coupons.map((coupon) => ({ ...coupon, demo: true })),
      ...couponRows.map(([id, store, category, name, benefit, conditions, code, end, stopped]) => ({
        ...publication(id, store, category),
        ...period(-1, end),
        name,
        benefit,
        conditions,
        code,
        instructions: code
          ? 'Código ilustrativo, sem valor comercial.'
          : 'Benefício ilustrativo, sem resgate.',
        demo: true,
        endedAt: stopped === undefined ? undefined : at(stopped),
      })),
    ],
    features: [
      ...base.features,
      {
        id: 'feature-ipe',
        cityId: PASSOS.id,
        enabled: true,
        order: 2,
        ...period(-1, 5),
        target: { kind: 'profile', id: 'mercado-ipe' },
      },
      {
        id: 'feature-market',
        cityId: PASSOS.id,
        enabled: true,
        order: 3,
        ...period(-1, 6),
        target: { kind: 'event', id: 'feira-papel' },
      },
    ],
  };
}
