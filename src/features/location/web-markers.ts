import { tokens } from '@/theme';

import type { AdvancedMarker, GoogleMap, MarkerLibrary } from './google-maps-loader';
import type { CommercialMarker } from './map-contract';

export function createWebMarkers(
  map: GoogleMap,
  library: MarkerLibrary,
  select: (id: string) => void,
  document: Document,
) {
  const mounted = new Map<
    string,
    {
      marker: AdvancedMarker;
      content: HTMLElement;
      listener: () => void;
    }
  >();

  function remove(id: string) {
    const item = mounted.get(id);
    if (!item) return;
    item.marker.removeEventListener('gmp-click', item.listener);
    item.marker.map = null;
    item.marker.replaceChildren();
    mounted.delete(id);
  }

  return {
    update(markers: readonly CommercialMarker[], selectedId?: string) {
      const visible = new Set(markers.map(({ id }) => id));
      for (const id of mounted.keys()) if (!visible.has(id)) remove(id);
      for (const { id, coordinates, label } of markers) {
        const position = { lat: coordinates.latitude, lng: coordinates.longitude };
        let item = mounted.get(id);
        if (!item) {
          const marker = new library.AdvancedMarkerElement({
            map,
            position,
            title: label,
            gmpClickable: true,
          });
          const target = document.createElement('span');
          Object.assign(target.style, {
            display: 'grid',
            placeItems: 'center',
            width: tokens.sizes.touchTarget + 'px',
            height: tokens.sizes.touchTarget + 'px',
          });
          const content = document.createElement('span');
          Object.assign(content.style, {
            display: 'grid',
            placeItems: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            border: `2px solid ${tokens.colors.onPrimary}`,
            color: tokens.colors.onPrimary,
            fontWeight: '700',
            fontSize: '18px',
            boxShadow: '0 2px 5px #0008',
          });
          target.setAttribute('aria-hidden', 'true');
          target.append(content);
          marker.append(target);
          const listener = () => select(id);
          marker.addEventListener('gmp-click', listener);
          item = { marker, content, listener };
          mounted.set(id, item);
        }
        const selected = id === selectedId;
        item.marker.position = position;
        item.marker.title = selected ? label + ' · Selecionado' : label;
        item.marker.zIndex = selected ? 1 : 0;
        item.content.style.backgroundColor = tokens.colors.primary;
        item.content.style.outline = selected ? `2px solid ${tokens.colors.background}` : '';
        item.content.textContent = selected ? '✓' : '•';
      }
    },
    dispose() {
      for (const id of mounted.keys()) remove(id);
    },
  };
}
