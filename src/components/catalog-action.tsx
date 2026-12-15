import { Pressable, StyleSheet, Text } from 'react-native';

import { tokens } from '@/theme';

export function CatalogAction({
  label,
  onPress,
  tone = 'brand',
}: {
  label: string;
  onPress: () => void;
  tone?: 'brand' | 'yellow' | 'blue' | 'neutral';
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.action, styles[tone]]}>
      <Text style={[styles.label, tone === 'yellow' && styles.darkLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: tokens.sizes.touchTarget,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    borderRadius: tokens.radii.pill,
  },
  brand: { backgroundColor: tokens.colors.brand, backgroundImage: tokens.gradients.brand },
  yellow: { backgroundColor: tokens.colors.coupon },
  blue: { backgroundColor: tokens.colors.comparison },
  neutral: { backgroundColor: tokens.colors.surface },
  label: { ...tokens.typography.emphasis, color: tokens.colors.text, textAlign: 'center' },
  darkLabel: { color: tokens.colors.background },
});
