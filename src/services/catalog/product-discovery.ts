import type { CatalogProduct } from '@/types';

import { comparePrices, sameIdentity } from './catalog-queries';
import type { CityCatalog } from './catalog-source';

export type PublicListing = CityCatalog['listings'][number];
export type ProductDestination = { kind: 'catalogo' | 'anuncio'; id: string };
export type ProductDiscovery =
  | {
      kind: 'catalogo';
      id: string;
      product: CatalogProduct;
      listings: readonly PublicListing[];
      quotes: ReturnType<typeof comparePrices>;
      lowest?: number;
      establishmentCount?: number;
    }
  | { kind: 'anuncio'; id: string; listing: PublicListing; advertiserName: string };

export function confirmedProduct(catalog: CityCatalog, listing: PublicListing) {
  if (!listing.catalogLink?.confirmed) return;
  return catalog.products.find(
    (product) =>
      product.id === listing.catalogLink?.productId && sameIdentity(product, listing.identity),
  );
}

export function discoverProducts(
  catalog: CityCatalog,
  scope: readonly PublicListing[] = catalog.listings,
): ProductDiscovery[] {
  const ids = new Set(scope.map(({ id }) => id));
  const listings = catalog.listings.filter(({ id }) => ids.has(id));
  const scopedById = new Map(listings.map((item) => [item.id, item]));
  const names = new Map(catalog.establishments.map(({ id, name }) => [id, name]));
  const groups = new Map<string, PublicListing[]>();
  const products = new Map<string, CatalogProduct>();
  for (const listing of listings) {
    const product = confirmedProduct(catalog, listing);
    if (!product) continue;
    const group = groups.get(product.id) ?? [];
    group.push(listing);
    groups.set(product.id, group);
    products.set(listing.id, product);
  }
  const seen = new Set<string>();
  return scope.flatMap((entry): ProductDiscovery[] => {
    const listing = scopedById.get(entry.id);
    if (!listing) return [];
    const product = products.get(listing.id);
    const key = product ? 'catalogo:' + product.id : 'anuncio:' + listing.id;
    if (seen.has(key)) return [];
    seen.add(key);
    if (!product)
      return [
        {
          kind: 'anuncio',
          id: listing.id,
          listing,
          advertiserName: names.get(listing.establishmentId) ?? '',
        },
      ];
    const associated = groups.get(product.id) ?? [];
    const quotes = comparePrices({ ...catalog, listings: associated }, product);
    return [
      {
        kind: 'catalogo',
        id: product.id,
        product,
        listings: associated,
        quotes,
        lowest: quotes[0]?.priceInCents,
      },
    ];
  });
}

export function resolveProduct(catalog: CityCatalog, destination: ProductDestination) {
  if (destination.kind === 'anuncio') {
    const listing = catalog.listings.find(({ id }) => id === destination.id);
    if (!listing) return;
    return {
      kind: 'anuncio' as const,
      id: listing.id,
      listing,
      advertiserName:
        catalog.establishments.find(({ id }) => id === listing.establishmentId)?.name ?? '',
    };
  }
  const permitted = catalog.listings.filter(
    (listing) => listing.catalogLink?.productId === destination.id,
  );
  return discoverProducts(catalog, permitted).find(
    ({ kind, id }) => kind === destination.kind && id === destination.id,
  );
}

export function listingPromotion(catalog: CityCatalog, id: string) {
  return catalog.promotionalOffers.find(
    ({ target }) => target?.kind === 'product' && target.id === id,
  );
}

export function groupProductHits<T extends { type: string; id: string }>(
  catalog: CityCatalog,
  hits: readonly T[],
): (T | { type: 'product-card'; id: string; product: ProductDiscovery })[] {
  const listingById = new Map(catalog.listings.map((item) => [item.id, item]));
  const scope = hits.flatMap((hit) => {
    const listing = hit.type === 'products' ? listingById.get(hit.id) : undefined;
    return listing ? [listing] : [];
  });
  const byListing = new Map<string, ProductDiscovery>();
  for (const product of discoverProducts(catalog, scope)) {
    for (const listing of product.kind === 'catalogo' ? product.listings : [product.listing])
      byListing.set(listing.id, product);
  }
  const seen = new Set<ProductDiscovery>();
  return hits.flatMap(
    (hit): (T | { type: 'product-card'; id: string; product: ProductDiscovery })[] => {
      if (hit.type !== 'products') return [hit];
      const product = byListing.get(hit.id);
      if (!product || seen.has(product)) return [];
      seen.add(product);
      return [{ type: 'product-card', id: product.kind + ':' + product.id, product }];
    },
  );
}
