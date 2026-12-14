import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';

import { PriceText } from './price-text';

type OfferCardProps = {
  title: string;
  priceInCents: number;
  discountPercent?: number;
  validityLabel?: string;
  icon?: ReactNode;
};

export function OfferCard({
  title,
  priceInCents,
  discountPercent,
  validityLabel,
  icon,
}: OfferCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.media} aria-hidden>
        {icon ?? <Text style={styles.title}>◇</Text>}
      </View>
      <View style={styles.details}>
        <Text style={styles.title}>{title}</Text>
        <PriceText priceInCents={priceInCents} />
        {validityLabel && <Text style={styles.secondary}>{validityLabel}</Text>}
      </View>
      {discountPercent !== undefined && <Text style={styles.discount}>-{discountPercent}%</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.card,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
  },
  media: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.background,
    backgroundImage: tokens.gradients.media,
    borderRadius: tokens.radii.card,
    height: tokens.sizes.touchTarget,
    width: tokens.sizes.touchTarget,
  },
  details: { flexGrow: 1, flexShrink: 1 },
  title: { ...tokens.typography.body, color: tokens.colors.text },
  secondary: { ...tokens.typography.caption, color: tokens.colors.textMuted },
  discount: {
    ...tokens.typography.caption,
    backgroundColor: tokens.colors.brand,
    color: tokens.colors.text,
    borderRadius: tokens.radii.pill,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
  },
});
