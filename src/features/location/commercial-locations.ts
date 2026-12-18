import type { CityCatalog } from '@/services/catalog/catalog-source';
import type { Coordinates } from '@/types';
import { orderByProximity, validCoordinates } from '@/utils/geography';
import { matchesSearch } from '@/utils/search-match';

import type { CommercialMarker, MapRegion } from './map-contract';

export function commercialLocations(catalog: CityCatalog) {
  const companies = new Map(catalog.establishments.map((company) => [company.id, company]));
  return catalog.mapLocations.flatMap((location) => {
    const company = companies.get(location.businessId);
    if (
      !company ||
      !catalog.city.enabled ||
      location.cityId !== catalog.city.id ||
      !location.public ||
      !location.confirmed ||
      !validCoordinates(location)
    )
      return [];

    const classifications = catalog.classifications.filter(
      (link) => link.businessId === company.id,
    );
    const categories = catalog.categories.filter((category) =>
      classifications.some((link) => link.categoryId === category.id),
    );
    const subcategories = catalog.subcategories.filter((subcategory) =>
      classifications.some(
        (link) =>
          link.categoryId === subcategory.categoryId && link.subcategoryId === subcategory.id,
      ),
    );
    const id = JSON.stringify([
      location.cityId,
      company.id,
      location.id ?? [location.address, location.latitude, location.longitude],
    ]);
    const marker: CommercialMarker = {
      id,
      businessId: company.id,
      coordinates: { latitude: location.latitude, longitude: location.longitude },
      label: [company.name, location.address, location.demo !== false && 'Local demonstrativo']
        .filter(Boolean)
        .join(' · '),
    };
    return [{ company, location, categories, subcategories, marker }];
  });
}

export type CommercialLocation = ReturnType<typeof commercialLocations>[number];

export function filterCommercialLocations(
  entries: readonly CommercialLocation[],
  query: string,
  categoryId: string,
  subcategoryId: string,
  origin?: Coordinates,
) {
  return orderByProximity(
    entries.filter(
      ({ company, location, categories, subcategories }) =>
        (!categoryId || categories.some(({ id }) => id === categoryId)) &&
        (!subcategoryId || subcategories.some(({ id }) => id === subcategoryId)) &&
        matchesSearch(query, [
          company.name,
          location.address,
          ...categories.map(({ name }) => name),
          ...subcategories.map(({ name }) => name),
        ]),
    ),
    origin,
    (a, b) => (a.marker.id < b.marker.id ? -1 : Number(a.marker.id > b.marker.id)),
  );
}

export function markerInRegion({ coordinates }: CommercialMarker, region: MapRegion) {
  const longitudeOffset = ((coordinates.longitude - region.center.longitude + 540) % 360) - 180;
  return (
    Math.abs(coordinates.latitude - region.center.latitude) <= region.latitudeDelta / 2 &&
    Math.abs(longitudeOffset) <= region.longitudeDelta / 2
  );
}

export function commercialViewport(region: MapRegion, entries: readonly CommercialLocation[]) {
  if (!entries.length) return region;
  const span = entries.reduce(
    (maximum, { marker }) => ({
      latitude: Math.max(
        maximum.latitude,
        Math.abs(marker.coordinates.latitude - region.center.latitude),
      ),
      longitude: Math.max(
        maximum.longitude,
        Math.abs(marker.coordinates.longitude - region.center.longitude),
      ),
    }),
    { latitude: 0, longitude: 0 },
  );
  return {
    ...region,
    latitudeDelta: Math.min(region.latitudeDelta, Math.max(0.012, span.latitude * 3)),
    longitudeDelta: Math.min(region.longitudeDelta, Math.max(0.012, span.longitude * 3)),
  };
}
