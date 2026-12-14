import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';
import type { Category } from '@/types';

type CategoryGridProps = {
  categories: readonly Category[];
  onCategoryPress: (category: Category) => void;
  renderIcon?: (category: Category) => ReactNode;
  columns?: 2 | 4;
};

export function CategoryGrid({
  categories,
  onCategoryPress,
  renderIcon,
  columns = 4,
}: CategoryGridProps) {
  return (
    <View style={styles.grid}>
      {categories.map((category) => (
        <Pressable
          key={category.id}
          accessibilityRole="button"
          accessibilityLabel={category.name}
          onPress={() => onCategoryPress(category)}
          style={[styles.tile, columns === 2 ? styles.half : styles.quarter]}
        >
          {renderIcon?.(category)}
          <Text style={styles.label}>{category.name}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.card,
    flexGrow: 1,
    minHeight: tokens.sizes.touchTarget,
    minWidth: tokens.sizes.touchTarget,
    padding: tokens.spacing.sm,
  },
  half: { flexBasis: '45%' },
  quarter: { flexBasis: '22%' },
  label: { ...tokens.typography.caption, color: tokens.colors.text, textAlign: 'center' },
});
