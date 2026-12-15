import { StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';

import { AppIcon } from './app-icon';
import { PriceText } from './price-text';

type PriceRowProps = {
  establishmentName: string;
  priceInCents: number;
  isLowest?: boolean;
  grouped?: boolean;
};

export function PriceRow({
  establishmentName,
  priceInCents,
  isLowest,
  grouped = false,
}: PriceRowProps) {
  return (
    <View style={[styles.row, grouped && styles.grouped]}>
      <View style={styles.avatar} aria-hidden>
        <AppIcon name="store" color={tokens.colors.textSecondary} />
      </View>
      <View style={styles.details}>
        <Text style={styles.name}>{establishmentName}</Text>
        {isLowest && <Text style={styles.badge}>Mais barato</Text>}
      </View>
      <PriceText priceInCents={priceInCents} tone={isLowest ? 'lowest' : 'default'} />
      <AppIcon name="chevron-right" size={16} color={tokens.colors.textSecondary} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.card,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    padding: tokens.spacing.cardPadding,
  },
  grouped: { borderWidth: 0, borderRadius: 0 },
  avatar: {
    width: tokens.sizes.touchTarget,
    height: tokens.sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.surfaceElevated,
    borderRadius: tokens.radii.button,
  },
  details: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.xs },
  name: { ...tokens.typography.body, color: tokens.colors.text },
  badge: {
    ...tokens.typography.caption,
    backgroundColor: tokens.colors.success,
    borderRadius: tokens.radii.pill,
    color: tokens.colors.background,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
  },
});
