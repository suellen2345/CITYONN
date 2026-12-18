import * as Location from 'expo-location';

import type { LocationAdapter, Permission } from './geolocation';

function permissionState(permission: Location.LocationPermissionResponse): Permission {
  if (permission.granted) return 'granted';
  if (!permission.canAskAgain) return 'blocked';
  return permission.status === 'undetermined' ? 'unrequested' : 'denied';
}

export const locationAdapter: LocationAdapter = {
  permission: async () => permissionState(await Location.getForegroundPermissionsAsync()),
  requestPermission: async () =>
    permissionState(await Location.requestForegroundPermissionsAsync()),
  servicesEnabled: Location.hasServicesEnabledAsync,
  async locate() {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
          mayShowUserSettingsDialog: false,
        }).then(({ coords, timestamp }) => ({
          status: 'available' as const,
          position: {
            coordinates: { latitude: coords.latitude, longitude: coords.longitude },
            accuracy: coords.accuracy ?? undefined,
            timestamp,
          },
        })),
        new Promise<{ status: 'unavailable' }>((resolve) => {
          timer = setTimeout(() => resolve({ status: 'unavailable' }), 15_000);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  },
};
