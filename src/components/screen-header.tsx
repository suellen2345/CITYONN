import { Pressable, StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
};

export function ScreenHeader({ title, subtitle, onBack }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      {onBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={onBack}
          style={styles.back}
        >
          <Text style={styles.title}>‹</Text>
        </Pressable>
      )}
      <View style={styles.labels}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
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
  labels: { flex: 1 },
  title: { ...tokens.typography.heading, color: tokens.colors.text },
  subtitle: { ...tokens.typography.caption, color: tokens.colors.textMuted },
});
