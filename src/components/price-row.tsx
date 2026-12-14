import { StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';

import { PriceText } from './price-text';

type PriceRowProps = {
  establishmentName: string;
  priceInCents: number;
  isLowest?: boolean;
};

export function PriceRow({ establishmentName, priceInCents, isLowest }: PriceRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.details}>
        <Text style={styles.name}>{establishmentName}</Text>
        <PriceText priceInCents={priceInCents} />
      </View>
      {isLowest && <Text style={styles.badge}>Mais barato</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.card,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.sm,
    padding: tokens.spacing.md,
  },
  details: { flexGrow: 1, flexShrink: 1 },
  name: { ...tokens.typography.body, color: tokens.colors.text },
  badge: {
    ...tokens.typography.caption,
    backgroundColor: tokens.colors.lowestPrice,
    borderRadius: tokens.radii.pill,
    color: tokens.colors.background,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
  },
});
