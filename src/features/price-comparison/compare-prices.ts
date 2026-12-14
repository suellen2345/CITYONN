import type { CityCatalog } from '@/services/catalog/catalog-source';
import type { CatalogProduct } from '@/types';

export function comparePrices(catalog: CityCatalog, product: CatalogProduct) {
  const stores = new Map(catalog.establishments.map((store) => [store.id, store.name]));
  const productName = product.name.trim().toLocaleLowerCase('pt-BR');

  return catalog.listings
    .flatMap((listing) => {
      const storeName = stores.get(listing.establishmentId);
      const matches = listing.catalogProductId
        ? listing.catalogProductId === product.id
        : listing.normalizedName === productName;

      if (!storeName || !listing.active || !matches) return [];

      return [{ id: listing.id, storeName, priceInCents: listing.priceInCents }];
    })
    .sort((a, b) => a.priceInCents - b.priceInCents);
}
