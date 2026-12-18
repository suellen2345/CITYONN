import { ActivityIndicator, Pressable, StyleSheet, Text, type PressableProps } from 'react-native';

import { tokens } from '@/theme';

import { AppIcon, type AppIconName } from './app-icon';

export function CatalogAction({
  label,
  style,
  accessibilityRole = 'button',
  tone = 'brand',
  loading = false,
  icon,
  disabled = false,
  accessibilityState,
  ...props
}: PressableProps & {
  label: string;
  loading?: boolean;
  icon?: AppIconName;
  tone?:
    'brand' | 'yellow' | 'blue' | 'neutral' | 'secondary' | 'text' | 'search' | 'row' | 'selected';
}) {
  const unavailable = disabled || loading;

  return (
    <Pressable
      {...props}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={props.accessibilityLabel ?? label}
      accessibilityState={{
        ...accessibilityState,
        disabled: unavailable,
        busy: loading || accessibilityState?.busy,
      }}
      disabled={unavailable}
      style={(state) => [
        styles.action,
        styles[tone],
        unavailable && styles.disabled,
        state.pressed && !unavailable && styles.pressed,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {loading && (
        <ActivityIndicator
          color={tone === 'yellow' ? tokens.colors.background : tokens.colors.onPrimary}
        />
      )}
      {icon && !loading && (
        <AppIcon
          name={icon}
          size={20}
          color={tone === 'brand' ? tokens.colors.onPrimary : tokens.colors.accentText}
        />
      )}
      <Text
        style={[
          styles.label,
          tone === 'search' && styles.searchLabel,
          tone === 'row' && styles.rowLabel,
          (tone === 'brand' || tone === 'blue') && styles.primaryLabel,
          tone === 'yellow' && styles.darkLabel,
          (tone === 'secondary' || tone === 'text') && styles.accentLabel,
        ]}
      >
        {label}
      </Text>
      {tone === 'row' && <AppIcon name="chevron-right" size={18} color={tokens.colors.textMuted} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: tokens.sizes.touchTarget,
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    minHeight: tokens.sizes.touchTarget,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    borderRadius: tokens.radii.button,
  },
  brand: { backgroundColor: tokens.colors.primary },
  yellow: { backgroundColor: tokens.colors.attention },
  blue: { backgroundColor: tokens.colors.primary },
  secondary: { borderWidth: 1, borderColor: tokens.colors.primary },
  text: { backgroundColor: 'transparent' },
  search: {
    justifyContent: 'flex-start',
    backgroundColor: tokens.colors.elevated,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  searchLabel: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  selected: {
    backgroundColor: tokens.colors.elevated,
    borderWidth: 1,
    borderColor: tokens.colors.accentText,
  },
  row: { justifyContent: 'flex-start', backgroundColor: tokens.colors.surface },
  rowLabel: { ...tokens.typography.body, flex: 1, textAlign: 'left' },
  accentLabel: { color: tokens.colors.accentText },
  pressed: { opacity: tokens.interaction.pressedOpacity },
  disabled: { opacity: tokens.interaction.disabledOpacity },
  primaryLabel: { color: tokens.colors.onPrimary },
  neutral: { backgroundColor: tokens.colors.surface },
  label: {
    ...tokens.typography.emphasis,
    color: tokens.colors.textPrimary,
    textAlign: 'center',
    flexShrink: 1,
  },
  darkLabel: { color: tokens.colors.background },
});
