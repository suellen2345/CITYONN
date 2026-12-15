import { Pressable, StyleSheet, Text } from 'react-native';

import { tokens } from '@/theme';

export function CatalogAction({
  label,
  onPress,
  tone = 'brand',
}: {
  label: string;
  onPress: () => void;
  tone?: 'brand' | 'yellow' | 'blue' | 'neutral' | 'secondary';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.action, styles[tone], pressed && styles.pressed]}
    >
      <Text
        style={[
          styles.label,
          tone === 'yellow' && styles.darkLabel,
          tone === 'secondary' && styles.secondaryLabel,
        ]}
      >
        {label}
      </Text>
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
    borderRadius: tokens.radii.button,
  },
  brand: { backgroundColor: tokens.colors.primary },
  yellow: { backgroundColor: tokens.colors.coupon },
  blue: { backgroundColor: tokens.colors.primary },
  secondary: { borderWidth: 1, borderColor: tokens.colors.primary },
  secondaryLabel: { color: tokens.colors.primary },
  pressed: { opacity: 0.75 },
  neutral: { backgroundColor: tokens.colors.surface },
  label: { ...tokens.typography.emphasis, color: tokens.colors.text, textAlign: 'center' },
  darkLabel: { color: tokens.colors.background },
});
