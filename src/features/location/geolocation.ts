import type { Coordinates } from '@/types';

import { validCoordinates } from '@/utils/geography';

export type Position = { coordinates: Coordinates; accuracy?: number; timestamp: number };
export type Permission = 'unrequested' | 'granted' | 'denied' | 'blocked';
export type LocationState =
  | {
      status:
        Permission | 'initial' | 'checking' | 'locating' | 'disabled' | 'unavailable' | 'error';
    }
  | { status: 'available'; position: Position };

export type PositionResult =
  { status: 'available'; position: Position } | { status: 'blocked' | 'denied' | 'unavailable' };

export type LocationAdapter = {
  permission: () => Promise<Permission | 'disabled'>;
  requestPermission?: () => Promise<Permission>;
  servicesEnabled: () => Promise<boolean>;
  locate: () => Promise<PositionResult>;
};

export function createGeolocation(
  adapter: LocationAdapter,
  publish: (state: LocationState) => void,
) {
  let revision = 0;
  async function refresh(request = false) {
    const current = ++revision;
    const active = () => current === revision;
    publish({ status: 'checking' });
    try {
      let permission = await adapter.permission();
      if (!active()) return;
      if (
        request &&
        (permission === 'unrequested' || permission === 'denied') &&
        adapter.requestPermission
      ) {
        permission = await adapter.requestPermission();
        if (!active()) return;
      }
      if (
        permission === 'granted' ||
        !request ||
        permission !== 'unrequested' ||
        adapter.requestPermission
      ) {
        publish({ status: permission });
        if (permission !== 'granted') return;
      }
      if (!(await adapter.servicesEnabled())) {
        if (active()) publish({ status: 'disabled' });
        return;
      }
      if (!active()) return;
      publish({ status: 'locating' });
      const result = await adapter.locate();
      if (!active()) return;
      if (
        result.status === 'available' &&
        (!validCoordinates(result.position.coordinates) ||
          !Number.isFinite(result.position.timestamp))
      ) {
        publish({ status: 'unavailable' });
        return;
      }
      publish(result);
    } catch {
      if (active()) publish({ status: 'error' });
    }
  }
  return {
    refresh,
    cancel: () => {
      revision++;
    },
  };
}
