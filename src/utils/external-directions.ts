import { openURL } from 'expo-linking';

import type { BusinessLocation } from '@/types';

import { canOpenDirections } from './geography';

export function externalDirectionsUrl(
  location: BusinessLocation,
  context: { cityId: string; approvedBusinessId?: string },
) {
  if (
    location.cityId !== context.cityId ||
    location.businessId !== context.approvedBusinessId ||
    !canOpenDirections(location)
  )
    return undefined;
  const url = new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api', '1');
  url.searchParams.set('destination', `${location.latitude},${location.longitude}`);
  return url.toString();
}

export async function openExternalDirections(
  location: BusinessLocation,
  context: Parameters<typeof externalDirectionsUrl>[1],
) {
  const url = externalDirectionsUrl(location, context);
  if (!url) return false;
  await openURL(url);
  return true;
}
