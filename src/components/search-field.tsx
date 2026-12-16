import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { tokens } from '@/theme';

import { AppIcon } from './app-icon';

export function SearchField({ style, ...props }: TextInputProps) {
  return (
    <View style={styles.field}>
      <AppIcon name="search" size={20} color={tokens.colors.textSecondary} />
      <TextInput
        accessibilityRole="searchbox"
        placeholderTextColor={tokens.colors.textSecondary}
        {...props}
        style={[styles.input, style]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.md,
    backgroundColor: tokens.colors.elevated,
    borderColor: tokens.colors.border,
    borderWidth: 1,
    borderRadius: tokens.radii.field,
  },
  input: {
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
    flex: 1,
    minWidth: 0,
    minHeight: tokens.sizes.touchTarget,
  },
});
