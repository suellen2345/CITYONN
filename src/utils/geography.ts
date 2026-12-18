import type { BusinessLocation, City, Coordinates } from '@/types';

export function validCoordinates(point: Coordinates): boolean {
  return (
    Number.isFinite(point.latitude) &&
    Math.abs(point.latitude) <= 90 &&
    Number.isFinite(point.longitude) &&
    Math.abs(point.longitude) <= 180
  );
}

export function distanceMeters(origin: Coordinates, destination: Coordinates): number | null {
  if (!validCoordinates(origin) || !validCoordinates(destination)) return null;
  const radians = Math.PI / 180;
  const latitude = (destination.latitude - origin.latitude) * radians;
  const longitude = (destination.longitude - origin.longitude) * radians;
  const a =
    Math.sin(latitude / 2) ** 2 +
    Math.cos(origin.latitude * radians) *
      Math.cos(destination.latitude * radians) *
      Math.sin(longitude / 2) ** 2;
  return 12_742_000 * Math.asin(Math.sqrt(Math.min(1, a)));
}

export function formatDistance(meters: number): string {
  return meters < 1000
    ? Math.round(meters) + ' m'
    : new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(meters / 1000) + ' km';
}

export function cityViewport(city: City, position?: Coordinates) {
  const geography = city.geography;
  const bounds = geography?.bounds;
  const valid = position && validCoordinates(position);
  const compatible =
    valid &&
    bounds &&
    position.latitude >= bounds.south &&
    position.latitude <= bounds.north &&
    position.longitude >= bounds.west &&
    position.longitude <= bounds.east;
  return {
    viewport: geography && {
      ...geography.viewport,
      center: compatible ? position : geography.center,
    },
    origin: compatible ? position : undefined,
    outside: Boolean(valid && bounds && !compatible),
  };
}

export function orderByProximity<
  T extends { company: { id: string; name: string }; location: Coordinates },
>(entries: readonly T[], origin?: Coordinates, tieBreaker?: (a: T, b: T) => number) {
  return entries
    .map((entry) => ({
      ...entry,
      distance: origin ? distanceMeters(origin, entry.location) : null,
    }))
    .sort(
      (a, b) =>
        (a.distance ?? Infinity) - (b.distance ?? Infinity) ||
        a.company.name.localeCompare(b.company.name, 'pt-BR') ||
        (a.company.id < b.company.id ? -1 : Number(a.company.id > b.company.id)) ||
        (tieBreaker?.(a, b) ?? 0),
    );
}

export function canOpenDirections(location: BusinessLocation): boolean {
  return (
    location.demo === false &&
    location.public &&
    location.confirmed &&
    Boolean(location.address.trim()) &&
    validCoordinates(location)
  );
}
