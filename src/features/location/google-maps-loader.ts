type LatLng = { lat: number; lng: number };
type Bounds = { north: number; south: number; east: number; west: number };
type Listener = { remove: () => void };
export type GoogleMap = {
  fitBounds: (bounds: Bounds, padding: number) => void;
  getCenter: () => { toJSON: () => LatLng } | undefined;
  getBounds: () => { toJSON: () => Bounds } | undefined;
  addListener: (event: string, listener: () => void) => Listener;
  getMapCapabilities?: () => { isAdvancedMarkersAvailable?: boolean };
};
export type AdvancedMarker = HTMLElement & {
  map: GoogleMap | null;
  position: LatLng;
  zIndex: number;
};
export type MarkerLibrary = {
  AdvancedMarkerElement: new (options: {
    map: GoogleMap;
    position: LatLng;
    title: string;
    gmpClickable: boolean;
  }) => AdvancedMarker;
};
type Circle = { setMap: (map: GoogleMap | null) => void };
export type GoogleMaps = {
  importLibrary?: (name: 'marker') => Promise<MarkerLibrary>;
  Map: new (
    element: HTMLElement,
    options: {
      center: LatLng;
      zoom: number;
      mapId?: string;
      gestureHandling: 'cooperative';
      zoomControl: true;
      streetViewControl: false;
      mapTypeControl: false;
      clickableIcons: false;
    },
  ) => GoogleMap;
  Circle: new (options: {
    map: GoogleMap;
    center: LatLng;
    radius: number;
    fillColor: string;
    fillOpacity: number;
    strokeColor: string;
    strokeWeight: number;
  }) => Circle;
};

type MapsWindow = Pick<Window, 'document'> & {
  google?: { maps?: GoogleMaps };
  cityonnMapsReady?: () => void;
  gm_authFailure?: () => void;
};

export function createMapsLoader(browser: MapsWindow, timeoutMs: number) {
  const { document } = browser;
  let pending: Promise<GoogleMaps> | undefined;
  let authFailed = false;
  let rejectLoad: (() => void) | undefined;
  const authListeners = new Set<() => void>();

  return {
    onAuthFailure(listener: () => void) {
      authListeners.add(listener);
      if (authFailed) listener();
      return () => {
        authListeners.delete(listener);
      };
    },
    load(key: string) {
      if (authFailed) return Promise.reject(new Error('Falha de autenticação do mapa.'));
      if (pending) return pending;

      const previousAuthFailure = browser.gm_authFailure;
      browser.gm_authFailure = () => {
        authFailed = true;
        rejectLoad?.();
        for (const listener of authListeners) listener();
        previousAuthFailure?.();
      };

      pending = new Promise<GoogleMaps>((resolve, reject) => {
        const script = document.createElement('script');
        const url = new URL('https://maps.googleapis.com/maps/api/js');
        url.search = new URLSearchParams({
          key,
          loading: 'async',
          callback: 'cityonnMapsReady',
          v: 'quarterly',
        }).toString();
        script.src = url.href;
        script.async = true;
        function finish(maps?: GoogleMaps) {
          clearTimeout(timer);
          delete browser.cityonnMapsReady;
          script.onerror = null;
          rejectLoad = undefined;
          if (maps) {
            resolve(maps);
          } else {
            script.remove();
            browser.gm_authFailure = previousAuthFailure;
            reject(new Error('Não foi possível carregar o mapa.'));
          }
        }
        const timer = setTimeout(() => finish(), timeoutMs);
        rejectLoad = () => finish();
        script.onerror = rejectLoad;
        browser.cityonnMapsReady = () => {
          const maps = browser.google?.maps;
          finish(maps?.Map && maps.Circle ? maps : undefined);
        };
        document.head.appendChild(script);
      }).catch((error: unknown) => {
        pending = undefined;
        throw error;
      });
      return pending;
    },
  };
}
