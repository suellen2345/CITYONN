import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';

import { tokens } from '@/theme';

export function CatalogAction({
  label,
  style,
  accessibilityRole = 'button',
  tone = 'brand',
  ...props
}: PressableProps & {
  label: string;
  tone?: 'brand' | 'yellow' | 'blue' | 'neutral' | 'secondary' | 'text';
}) {
  return (
    <Pressable
      {...props}
      accessibilityRole={accessibilityRole}
      style={(state) => [
        styles.action,
        styles[tone],
        state.pressed && styles.pressed,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      <Text
        style={[
          styles.label,
          tone === 'yellow' && styles.darkLabel,
          (tone === 'secondary' || tone === 'text') && styles.accentLabel,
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
  text: { backgroundColor: 'transparent' },
  accentLabel: { color: tokens.colors.primary },
  pressed: { opacity: 0.75 },
  neutral: { backgroundColor: tokens.colors.surface },
  label: { ...tokens.typography.emphasis, color: tokens.colors.text, textAlign: 'center' },
  darkLabel: { color: tokens.colors.background },
});
