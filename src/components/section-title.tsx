import { StyleSheet, Text } from 'react-native';

import { tokens } from '@/theme';

export function SectionTitle({ title }: { title: string }) {
  return (
    <Text accessibilityRole="header" style={styles.title}>
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: { ...tokens.typography.heading, color: tokens.colors.text },
});
