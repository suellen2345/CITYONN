import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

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
  columns,
  featuredId,
}: CategoryGridProps) {
  const { width, fontScale } = useWindowDimensions();
  const visibleColumns = columns ?? (width / fontScale < 360 ? 2 : 3);

  return (
    <View style={styles.grid}>
      {categories.map((category) => (
        <Pressable
          key={category.id}
          accessibilityRole={onCategoryPress ? 'button' : undefined}
          accessibilityLabel={onCategoryPress ? category.name : undefined}
          onPress={onCategoryPress ? () => onCategoryPress(category) : undefined}
          disabled={!onCategoryPress}
          style={({ pressed }) => [
            styles.tile,
            pressed && styles.pressed,
            columnStyles[visibleColumns],
            category.id === featuredId && styles.featured,
          ]}
        >
          {renderIcon ? (
            renderIcon(category)
          ) : (
            <AppIcon name={categoryIconName(category.id)} color={tokens.colors.primary} />
          )}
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
    borderWidth: 1,
    borderColor: tokens.colors.border,
    gap: tokens.spacing.xs,
    flexGrow: 1,
    minHeight: tokens.sizes.touchTarget,
    minWidth: tokens.sizes.touchTarget,
    padding: tokens.spacing.xs,
  },
  pressed: { opacity: tokens.interaction.pressedOpacity },
  half: { flexBasis: '45%' },
  third: { flexBasis: '30%' },
  quarter: { flexBasis: '22%' },
  featured: { flexBasis: '100%', flexDirection: 'row', gap: tokens.spacing.sm },
  label: {
    ...tokens.typography.categoryLabel,
    color: tokens.colors.textPrimary,
    flexShrink: 1,
    maxWidth: '100%',
    textAlign: 'center',
  },
});

const columnStyles = { 2: styles.half, 3: styles.third, 4: styles.quarter };
