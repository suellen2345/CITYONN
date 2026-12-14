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
  variant?: 'row' | 'tile';
};

export function OfferCard({
  title,
  priceInCents,
  discountPercent,
  validityLabel,
  icon,
  variant = 'row',
}: OfferCardProps) {
  const tile = variant === 'tile';
  return (
    <View style={[styles.card, tile && styles.tile]}>
      <View style={[styles.media, tile && styles.tileMedia]} aria-hidden>
        {icon ?? <Text style={styles.title}>◇</Text>}
      </View>
      <View style={tile ? styles.tileDetails : styles.details}>
        <Text style={tile ? styles.tileTitle : styles.title}>{title}</Text>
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
  tile: {
    flex: 1,
    flexDirection: 'column',
    flexWrap: 'nowrap',
    alignItems: 'stretch',
    gap: tokens.spacing.sm,
    padding: tokens.spacing.sm,
  },
  tileMedia: { width: '100%', height: tokens.sizes.bottomBar },
  tileDetails: { gap: tokens.spacing.xs },
  tileTitle: { ...tokens.typography.caption, color: tokens.colors.text },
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
