import { StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';

type ShowcaseBannerProps = {
  title: string;
  description: string;
  symbol: string;
  tone?: 'brand' | 'events';
  actionLabel?: string;
};

export function ShowcaseBanner({
  title,
  description,
  symbol,
  tone = 'brand',
  actionLabel,
}: ShowcaseBannerProps) {
  return (
    <View style={[styles.banner, tone === 'events' && styles.events]}>
      <View style={styles.copy}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Text style={styles.description}>{description}</Text>
        {actionLabel && <Text style={styles.action}>{actionLabel}</Text>}
      </View>
      <Text aria-hidden style={styles.symbol}>
        {symbol}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    padding: tokens.spacing.lg,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.brand,
    backgroundImage: tokens.gradients.brand,
  },
  events: { backgroundColor: tokens.colors.events, backgroundImage: tokens.gradients.events },
  copy: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.xs },
  title: { ...tokens.typography.heading, color: tokens.colors.text },
  description: { ...tokens.typography.body, color: tokens.colors.text },
  symbol: { ...tokens.typography.display, color: tokens.colors.text },
  action: {
    ...tokens.typography.emphasis,
    backgroundColor: tokens.colors.background,
    color: tokens.colors.text,
    borderRadius: tokens.radii.pill,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    marginTop: tokens.spacing.xs,
  },
});
