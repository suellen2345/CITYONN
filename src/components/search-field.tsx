import { useRef, useState, type ComponentRef } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { tokens } from '@/theme';

import { AppIcon } from './app-icon';

export function SearchField({
  style,
  onClear,
  onFocus,
  onBlur,
  ...props
}: TextInputProps & { onClear?: () => void }) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, focused && styles.focused]}>
      <AppIcon name="search" size={20} color={tokens.colors.textSecondary} />
      <TextInput
        accessibilityRole="searchbox"
        placeholderTextColor={tokens.colors.textSecondary}
        {...props}
        ref={input}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[styles.input, webInput, style]}
      />
      {!!props.value && onClear && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Limpar busca"
          onPress={() => {
            onClear();
            input.current?.focus();
          }}
          style={styles.clear}
        >
          <Text style={styles.clearLabel}>×</Text>
        </Pressable>
      )}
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
  focused: { borderColor: tokens.colors.accentText },
  clear: {
    width: tokens.sizes.touchTarget,
    minHeight: tokens.sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearLabel: { ...tokens.typography.heading, color: tokens.colors.textSecondary },
  input: {
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
    flex: 1,
    minWidth: 0,
    minHeight: tokens.sizes.touchTarget,
  },
});

const webInput = Platform.select({
  web: { outlineStyle: 'solid', outlineColor: 'transparent', outlineWidth: 0 } as const,
});
