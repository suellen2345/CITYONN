import type { LocationAdapter } from './geolocation';

function supportsLocation() {
  return typeof window !== 'undefined' && window.isSecureContext && Boolean(navigator.geolocation);
}

export const locationAdapter: LocationAdapter = {
  async permission() {
    if (!supportsLocation()) return 'disabled';
    try {
      const permission = await navigator.permissions?.query({ name: 'geolocation' });
      if (permission?.state === 'granted') return 'granted';
      if (permission?.state === 'denied') return 'blocked';
    } catch {
      // Alguns navegadores só expõem a decisão após a ação do visitante.
    }
    return 'unrequested';
  },
  async servicesEnabled() {
    return supportsLocation();
  },
  locate: () =>
    new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        ({ coords, timestamp }) =>
          resolve({
            status: 'available',
            position: {
              coordinates: { latitude: coords.latitude, longitude: coords.longitude },
              accuracy: coords.accuracy,
              timestamp,
            },
          }),
        (error) => {
          if (error.code === 1) resolve({ status: 'blocked' });
          else if (error.code === 2 || error.code === 3) resolve({ status: 'unavailable' });
          else reject(error);
        },
        { maximumAge: 0, timeout: 15_000 },
      );
    }),
};
