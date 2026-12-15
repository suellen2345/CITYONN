import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';
import type { Category } from '@/types';

import { AppIcon, categoryIconName } from './app-icon';

type CategoryGridProps = {
  categories: readonly Category[];
  onCategoryPress?: (category: Category) => void;
  renderIcon?: (category: Category) => ReactNode;
  columns?: 2 | 4;
  featuredId?: Category['id'];
};

export function CategoryGrid({
  categories,
  onCategoryPress,
  renderIcon,
  columns = 4,
  featuredId,
}: CategoryGridProps) {
  const Tile = onCategoryPress ? Pressable : View;

  return (
    <View style={styles.grid}>
      {categories.map((category) => (
        <Tile
          key={category.id}
          accessibilityRole={onCategoryPress ? 'button' : undefined}
          accessibilityLabel={onCategoryPress ? category.name : undefined}
          onPress={onCategoryPress ? () => onCategoryPress(category) : undefined}
          style={[
            styles.tile,
            columns === 2 ? styles.half : styles.quarter,
            category.id === featuredId && styles.featured,
          ]}
        >
          {renderIcon ? (
            renderIcon(category)
          ) : (
            <AppIcon name={categoryIconName(category.id)} color={tokens.colors.primary} />
          )}
          <Text style={styles.label}>{category.name}</Text>
        </Tile>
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
    borderWidth: 1,
    borderColor: tokens.colors.border,
    gap: tokens.spacing.xs,
    flexGrow: 1,
    minHeight: tokens.sizes.touchTarget,
    minWidth: tokens.sizes.touchTarget,
    padding: tokens.spacing.xs,
  },
  half: { flexBasis: '45%' },
  quarter: { flexBasis: '22%' },
  featured: { flexBasis: '100%', flexDirection: 'row', gap: tokens.spacing.sm },
  label: {
    ...tokens.typography.categoryLabel,
    color: tokens.colors.text,
    flexShrink: 1,
    maxWidth: '100%',
    textAlign: 'center',
  },
});
