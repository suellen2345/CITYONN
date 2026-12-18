import type { ReactElement, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { tokens } from '@/theme';

type ScreenHeaderProps = {
  title: string | ReactElement;
  subtitle?: string;
  onBack?: () => void;
  accessory?: ReactNode;
  style?: ViewStyle;
  centered?: boolean;
};

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  accessory,
  style,
  centered = false,
}: ScreenHeaderProps) {
  return (
    <View style={[styles.header, style]}>
      {onBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <Text aria-hidden style={styles.title}>
            ‹
          </Text>
        </Pressable>
      )}
      <View style={[styles.labels, centered && onBack && styles.labelsWithBack]}>
        {typeof title === 'string' ? (
          <Text accessibilityRole="header" style={[styles.title, centered && styles.centered]}>
            {title}
          </Text>
        ) : (
          title
        )}
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {accessory}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    padding: tokens.spacing.lg,
  },
  back: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: tokens.sizes.touchTarget,
    minWidth: tokens.sizes.touchTarget,
  },
  pressed: { opacity: tokens.interaction.pressedOpacity },
  centered: { textAlign: 'center' },
  labelsWithBack: { paddingRight: tokens.sizes.touchTarget + tokens.spacing.sm },
  labels: { flex: 1, minWidth: 0 },
  title: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  subtitle: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
});
