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
  discovery?: boolean;
  extra?: { label: string; accessibilityLabel: string; onPress: () => void };
};

export function CategoryGrid({
  categories,
  onCategoryPress,
  renderIcon,
  columns,
  featuredId,
  discovery = false,
  extra,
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
            discovery && styles.discoveryTile,
            pressed && styles.pressed,
            columnStyles[visibleColumns],
            category.id === featuredId && styles.featured,
          ]}
        >
          {renderIcon ? (
            renderIcon(category)
          ) : (
            <View style={discovery && styles.iconSurface}>
              <AppIcon
                name={categoryIconName(category.id)}
                size={discovery ? 24 : undefined}
                color={discovery ? tokens.colors.accentText : tokens.colors.primary}
              />
            </View>
          )}
          <Text style={[styles.label, discovery && styles.discoveryLabel]}>{category.name}</Text>
        </Pressable>
      ))}
      {extra && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={extra.accessibilityLabel}
          onPress={extra.onPress}
          style={({ pressed }) => [
            styles.tile,
            discovery && styles.discoveryTile,
            columnStyles[visibleColumns],
            styles.extra,
            pressed && styles.pressed,
          ]}
        >
          <View style={discovery && styles.iconSurface}>
            <AppIcon name="chevron-right" size={24} color={tokens.colors.accentText} />
          </View>
          <Text style={[styles.label, discovery && styles.discoveryLabel]}>{extra.label}</Text>
        </Pressable>
      )}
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
  discoveryTile: {
    borderWidth: 0,
    backgroundColor: tokens.colors.card,
    paddingVertical: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.xs,
    gap: tokens.spacing.sm,
    minHeight: tokens.sizes.touchTarget * 1.75,
  },
  iconSurface: {
    backgroundColor: tokens.colors.elevated,
    width: tokens.sizes.brandMark + tokens.spacing.xs,
    height: tokens.sizes.brandMark + tokens.spacing.xs,
    borderRadius: tokens.radii.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discoveryLabel: { ...tokens.typography.categoryLabel, fontWeight: '600' },
  extra: { backgroundColor: tokens.colors.surface },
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
