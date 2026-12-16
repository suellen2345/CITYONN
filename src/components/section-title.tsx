import { StyleSheet, Text } from 'react-native';

import { tokens } from '@/theme';

export function SectionTitle({ title, compact = false }: { title: string; compact?: boolean }) {
  return (
    <Text accessibilityRole="header" style={[styles.title, compact && styles.compact]}>
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  compact: tokens.typography.section,
  title: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
});
