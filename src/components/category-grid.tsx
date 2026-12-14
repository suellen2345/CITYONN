import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { tokens } from '@/theme';
import type { Category } from '@/types';

import { CatalogPhoto } from './catalog-photo';

type CategoryGridProps = {
  categories: readonly Category[];
  onCategoryPress?: (category: Category) => void;
  renderIcon?: (category: Category) => ReactNode;
  columns?: 2 | 4;
  featuredId?: Category['id'];
  photos?: Readonly<Partial<Record<string, ImageSourcePropType>>>;
};

export function CategoryGrid({
  categories,
  onCategoryPress,
  renderIcon,
  columns = 4,
  featuredId,
  photos,
}: CategoryGridProps) {
  const Tile = onCategoryPress ? Pressable : View;

  return (
    <View style={styles.grid}>
      {categories.map((category) => {
        const photo = photos?.[category.id];
        return (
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
            {photo ? <CatalogPhoto source={photo} style={styles.photo} /> : renderIcon?.(category)}
            <Text style={styles.label}>{category.name}</Text>
          </Tile>
        );
      })}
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
  featured: { flexBasis: '100%', flexDirection: 'row', gap: tokens.spacing.sm },
  photo: {
    width: tokens.sizes.touchTarget,
    height: tokens.spacing.xl,
    borderRadius: tokens.spacing.xs,
    marginBottom: tokens.spacing.xs,
  },
  label: {
    ...tokens.typography.caption,
    color: tokens.colors.text,
    flexShrink: 1,
    maxWidth: '100%',
    textAlign: 'center',
  },
});
