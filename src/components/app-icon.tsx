import { Platform, type ColorValue } from 'react-native';
import Svg, { Circle, Ellipse, Line, Path, Polyline, Rect } from 'react-native-svg';

export type AppIconName =
  | 'sparkles'
  | 'basket'
  | 'store'
  | 'briefcase'
  | 'pill'
  | 'utensils'
  | 'paw'
  | 'hammer'
  | 'shirt'
  | 'monitor'
  | 'armchair'
  | 'ticket'
  | 'search'
  | 'home'
  | 'map-pin'
  | 'menu'
  | 'chart'
  | 'megaphone'
  | 'bell'
  | 'circle-help'
  | 'info'
  | 'chevron-right'
  | 'user'
  | 'star'
  | 'percent'
  | 'calendar';

const CATEGORY_ICONS: Readonly<Record<string, AppIconName>> = {
  trending: 'sparkles',
  supermarkets: 'basket',
  stores: 'store',
  services: 'briefcase',
  pharmacies: 'pill',
  restaurants: 'utensils',
  'pet-shops': 'paw',
  construction: 'hammer',
  fashion: 'shirt',
  electronics: 'monitor',
  furniture: 'armchair',
  beauty: 'sparkles',
  events: 'ticket',
  cart: 'basket',
  store: 'store',
  tools: 'briefcase',
  medical: 'pill',
  food: 'utensils',
  paw: 'paw',
  hammer: 'hammer',
  shirt: 'shirt',
  device: 'monitor',
  chair: 'armchair',
  calendar: 'ticket',
};

export function categoryIconName(key: string): AppIconName {
  return Object.hasOwn(CATEGORY_ICONS, key) ? (CATEGORY_ICONS[key] ?? 'store') : 'store';
}

type AppIconProps = {
  name: AppIconName;
  size?: number;
  color?: ColorValue;
};

export function AppIcon({ name, size = 24, color = '#FFFFFF' }: AppIconProps) {
  const common = {
    stroke: color,
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none' as const,
  };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      {...(Platform.OS === 'web'
        ? { 'aria-hidden': true }
        : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' })}
    >
      {name === 'sparkles' && (
        <>
          <Path {...common} d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
          <Path {...common} d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
        </>
      )}
      {name === 'basket' && (
        <>
          <Path {...common} d="m3 10 2 10h14l2-10H3Z" />
          <Path {...common} d="m8 10 4-7 4 7M8 13v4m4-4v4m4-4v4" />
        </>
      )}
      {name === 'store' && (
        <>
          <Path {...common} d="M4 10v10h16V10M3 10l2-6h14l2 6" />
          <Path {...common} d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M9 20v-6h6v6" />
        </>
      )}
      {name === 'briefcase' && (
        <>
          <Rect {...common} x="3" y="7" width="18" height="14" rx="2" />
          <Path {...common} d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2" />
        </>
      )}
      {name === 'pill' && (
        <>
          <Path {...common} d="M10.5 3.5a5 5 0 0 1 7.1 7.1l-7 7.9a5 5 0 0 1-7.1-7.1l7-7.9Z" />
          <Path {...common} d="m8 9 7 6" />
        </>
      )}
      {name === 'utensils' && (
        <>
          <Path {...common} d="M7 3v7m-3-7v4a3 3 0 0 0 6 0V3M7 10v11m10-18v18m0-18c3 2 3 6 0 8" />
        </>
      )}
      {name === 'paw' && (
        <>
          <Circle {...common} cx="12" cy="15" r="5" />
          <Ellipse {...common} cx="5" cy="8" rx="1.5" ry="2" />
          <Ellipse {...common} cx="10" cy="5" rx="1.5" ry="2" />
          <Ellipse {...common} cx="15" cy="5" rx="1.5" ry="2" />
          <Ellipse {...common} cx="19" cy="8" rx="1.5" ry="2" />
        </>
      )}
      {name === 'hammer' && (
        <>
          <Path {...common} d="m14 6 4-4 4 4-4 4m-3-7 6 6M4 20l10-10m-4-4 4 4-3 3-4-4 3-3Z" />
        </>
      )}
      {name === 'shirt' && (
        <>
          <Path {...common} d="m8 4-5 3 3 4 3-2v12h10V9l3 2 3-4-5-3-3 2h-6L8 4Z" />
        </>
      )}
      {name === 'monitor' && (
        <>
          <Rect {...common} x="3" y="4" width="18" height="13" rx="2" />
          <Path {...common} d="M8 21h8m-4-4v4m-5-9 3-3 2 2 4-4" />
        </>
      )}
      {name === 'armchair' && (
        <>
          <Path
            {...common}
            d="M5 11V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M4 11a2 2 0 0 0-2 2v4h20v-4a2 2 0 0 0-2-2M5 17v4m14-4v4M6 11h12v6H6z"
          />
        </>
      )}
      {name === 'ticket' && (
        <>
          <Path
            {...common}
            d="M3 7a2 2 0 0 0 0 4v2a2 2 0 0 0 0 4h18a2 2 0 0 0 0-4v-2a2 2 0 0 0 0-4H3Z"
          />
          <Path {...common} d="M13 7v2m0 3v2m0 3v2" />
        </>
      )}
      {name === 'search' && (
        <>
          <Circle {...common} cx="10.8" cy="10.8" r="6.8" />
          <Path {...common} d="m16 16 5 5" />
        </>
      )}
      {name === 'home' && (
        <>
          <Path {...common} d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z" />
        </>
      )}
      {name === 'map-pin' && (
        <>
          <Path {...common} d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
          <Circle {...common} cx="12" cy="10" r="2.5" />
        </>
      )}
      {name === 'menu' && (
        <>
          <Line {...common} x1="4" y1="6" x2="20" y2="6" />
          <Line {...common} x1="4" y1="12" x2="20" y2="12" />
          <Line {...common} x1="4" y1="18" x2="20" y2="18" />
        </>
      )}
      {name === 'chart' && (
        <>
          <Polyline {...common} points="3,17 8,11 12,14 20,5" />
          <Path {...common} d="M14 5h6v6" />
        </>
      )}
      {name === 'megaphone' && (
        <>
          <Path {...common} d="m3 11 18-6v14L3 13v-2Zm0 2 2 7h5l-3-6m14-6v10" />
        </>
      )}
      {name === 'bell' && (
        <>
          <Path {...common} d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4" />
        </>
      )}
      {name === 'circle-help' && (
        <>
          <Circle {...common} cx="12" cy="12" r="9" />
          <Path {...common} d="M9.5 9a2.6 2.6 0 1 1 4.4 1.9c-1.2 1.1-1.9 1.5-1.9 3.1m0 3h.01" />
        </>
      )}
      {name === 'info' && (
        <>
          <Circle {...common} cx="12" cy="12" r="9" />
          <Path {...common} d="M12 11v5m0-8h.01" />
        </>
      )}
      {name === 'chevron-right' && <Path {...common} d="m9 18 6-6-6-6" />}
      {name === 'user' && (
        <>
          <Circle {...common} cx="12" cy="8" r="4" />
          <Path {...common} d="M4 21a8 8 0 0 1 16 0" />
        </>
      )}
      {name === 'star' && (
        <Path
          {...common}
          d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"
        />
      )}
      {name === 'percent' && (
        <>
          <Line {...common} x1="19" y1="5" x2="5" y2="19" />
          <Circle {...common} cx="6.5" cy="6.5" r="2.5" />
          <Circle {...common} cx="17.5" cy="17.5" r="2.5" />
        </>
      )}
      {name === 'calendar' && (
        <>
          <Rect {...common} x="3" y="5" width="18" height="16" rx="2" />
          <Path {...common} d="M16 3v4M8 3v4M3 10h18" />
        </>
      )}
    </Svg>
  );
}
