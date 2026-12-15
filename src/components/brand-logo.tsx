import { StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';

export function BrandLogo({
  large = false,
  editorial = false,
}: {
  large?: boolean;
  editorial?: boolean;
}) {
  return (
    <View style={styles.row}>
      {!large && !editorial && <BrandMark />}
      <Text
        accessibilityRole="header"
        style={[
          styles.wordmark,
          large && styles.large,
          editorial && styles.editorial,
          large && editorial && styles.editorialLarge,
        ]}
      >
        CITY<Text style={!editorial && styles.accent}>ONN</Text>
      </Text>
    </View>
  );
}

export function BrandMark({ large = false }: { large?: boolean }) {
  const size = large ? tokens.sizes.brandMarkLarge : tokens.sizes.brandMark;
  return (
    <View aria-hidden style={[styles.markFrame, { width: size, height: size }]}>
      <View style={styles.markPin}>
        <View style={styles.markCenter} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', gap: tokens.spacing.sm },
  wordmark: { ...tokens.typography.heading, fontWeight: '800', color: tokens.colors.text },
  large: { ...tokens.typography.display, textAlign: 'center' },
  editorial: { fontSize: 28, fontStyle: 'italic', color: tokens.colors.primary },
  editorialLarge: { fontSize: tokens.typography.display.fontSize },
  accent: { color: tokens.colors.brandHighlight },
  markFrame: { alignItems: 'center', justifyContent: 'center' },
  markPin: {
    width: '72%',
    height: '72%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.pill,
    borderBottomRightRadius: tokens.spacing.xs,
    backgroundColor: tokens.colors.brand,
    backgroundImage: tokens.gradients.brand,
    transform: [{ rotate: '45deg' }],
  },
  markCenter: {
    width: '44%',
    height: '44%',
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.background,
  },
});
