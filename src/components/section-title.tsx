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
  compact: { fontSize: 17 },
  title: { ...tokens.typography.heading, color: tokens.colors.text },
});
