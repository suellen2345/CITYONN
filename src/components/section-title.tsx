import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';

export function SectionTitle({
  title,
  compact = false,
  action,
}: {
  title: string;
  compact?: boolean;
  action?: ReactNode;
}) {
  const heading = (
    <Text accessibilityRole="header" style={[styles.title, compact && styles.compact]}>
      {title}
    </Text>
  );
  return action ? (
    <View style={styles.row}>
      {heading}
      {action}
    </View>
  ) : (
    heading
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: tokens.spacing.sm,
  },
  compact: tokens.typography.section,
  title: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
});
