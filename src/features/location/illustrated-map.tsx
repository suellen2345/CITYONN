import { StyleSheet, View, type DimensionValue } from 'react-native';

import { tokens } from '@/theme';

const VERTICAL_ROADS: readonly DimensionValue[] = ['13%', '27%', '41%', '57%', '72%', '86%'];
const HORIZONTAL_ROADS: readonly DimensionValue[] = ['13%', '31%', '51%', '69%', '86%'];
const MARKERS: readonly { left: DimensionValue; top: DimensionValue }[] = [
  { left: '19%', top: '16%' },
  { left: '72%', top: '12%' },
  { left: '11%', top: '62%' },
  { left: '83%', top: '57%' },
  { left: '55%', top: '73%' },
];

export function IllustratedMap() {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Mapa ilustrativo de Passos com ruas e marcadores"
      style={styles.map}
    >
      <View aria-hidden style={[styles.park, styles.parkNorth]} />
      <View aria-hidden style={[styles.park, styles.parkSouth]} />
      <View aria-hidden style={styles.streetGrid}>
        {VERTICAL_ROADS.map((left) => (
          <View key={String(left)} style={[styles.verticalRoad, { left }]} />
        ))}
        {HORIZONTAL_ROADS.map((top) => (
          <View key={String(top)} style={[styles.horizontalRoad, { top }]} />
        ))}
      </View>
      <View aria-hidden style={styles.avenue} />
      <View aria-hidden style={styles.locationHalo}>
        <View style={styles.locationDot} />
      </View>
      {MARKERS.map(({ left, top }) => (
        <View key={String(left)} aria-hidden style={[styles.pin, { top, left }]}>
          <View style={styles.pinCenter} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    minHeight: tokens.sizes.mapHeight,
    overflow: 'hidden',
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  park: {
    position: 'absolute',
    width: '39%',
    height: '34%',
    backgroundColor: tokens.colors.elevated,
    borderRadius: tokens.radii.card,
  },
  parkNorth: { left: '-8%', top: '3%', transform: [{ rotate: '-14deg' }] },
  parkSouth: { right: '-4%', bottom: '9%', transform: [{ rotate: '18deg' }] },
  streetGrid: {
    position: 'absolute',
    width: '125%',
    height: '125%',
    transform: [{ rotate: '-12deg' }],
  },
  verticalRoad: {
    position: 'absolute',
    height: '100%',
    width: tokens.spacing.xs,
    backgroundColor: tokens.colors.border,
  },
  horizontalRoad: {
    position: 'absolute',
    width: '100%',
    height: tokens.spacing.xs,
    backgroundColor: tokens.colors.border,
  },
  avenue: {
    position: 'absolute',
    width: '120%',
    height: tokens.spacing.sm,
    backgroundColor: tokens.colors.textSecondary,
    transform: [{ rotate: '22deg' }],
  },
  locationHalo: {
    width: tokens.sizes.touchTarget,
    height: tokens.sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.mapHalo,
  },
  locationDot: {
    width: tokens.spacing.xl,
    height: tokens.spacing.xl,
    borderRadius: tokens.radii.pill,
    borderWidth: 2,
    borderColor: tokens.colors.textPrimary,
    backgroundColor: tokens.colors.mapLocation,
  },
  pin: {
    position: 'absolute',
    width: tokens.spacing.xl,
    height: tokens.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.pill,
    borderBottomRightRadius: tokens.spacing.xs,
    backgroundColor: tokens.colors.primary,
    transform: [{ rotate: '45deg' }],
  },
  pinCenter: {
    width: tokens.spacing.sm,
    height: tokens.spacing.sm,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.textPrimary,
  },
});
