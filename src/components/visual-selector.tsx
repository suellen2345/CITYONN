import { useEffect, useRef, type ComponentRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';

type VisualSelectorProps = {
  options: readonly [string, ...string[]];
  label: string;
  variant: 'chips' | 'tabs';
  selection: string;
  horizontal?: boolean;
  onSelect: (option: string) => void;
};

export function VisualSelector({
  options,
  label,
  variant,
  selection,
  horizontal = false,
  onSelect,
}: VisualSelectorProps) {
  const tabs = variant === 'tabs';

  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const positions = useRef(new Map<string, number>());
  useEffect(() => {
    if (horizontal && positions.current.has(selection)) {
      scroll.current?.scrollTo({ x: positions.current.get(selection) ?? 0, animated: false });
    }
  }, [horizontal, selection]);

  const controls = options.map((option) => {
    const selected = option === selection;

    return (
      <Pressable
        key={option}
        accessibilityRole={tabs ? 'tab' : 'button'}
        aria-selected={tabs ? selected : undefined}
        aria-pressed={tabs ? undefined : selected}
        onPress={() => onSelect(option)}
        onFocus={
          horizontal
            ? (event) => {
                const target: unknown = event.currentTarget;
                if (
                  Platform.OS === 'web' &&
                  typeof HTMLElement !== 'undefined' &&
                  target instanceof HTMLElement &&
                  !target.matches(':focus-visible')
                )
                  return;
                const x = positions.current.get(option);
                if (x !== undefined) scroll.current?.scrollTo({ x, animated: false });
              }
            : undefined
        }
        onLayout={
          horizontal
            ? ({ nativeEvent }) => {
                positions.current.set(option, nativeEvent.layout.x);
                if (selected)
                  scroll.current?.scrollTo({ x: nativeEvent.layout.x, animated: false });
              }
            : undefined
        }
        accessibilityState={{ selected }}
        style={({ pressed }) => [
          styles.option,
          tabs && styles.tab,
          selected && styles.selected,
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.label, selected && styles.selectedLabel]}>{option}</Text>
      </Pressable>
    );
  });

  if (horizontal)
    return (
      <ScrollView
        ref={scroll}
        horizontal
        style={webSelectorScrollbar}
        accessibilityLabel={label}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.horizontal}
      >
        {controls}
      </ScrollView>
    );
  return (
    <View
      accessibilityRole={tabs ? 'tablist' : undefined}
      accessibilityLabel={label}
      style={[styles.group, tabs && styles.tabs]}
    >
      {controls}
    </View>
  );
}

const styles = StyleSheet.create({
  horizontal: { flexDirection: 'row', gap: tokens.spacing.sm, paddingBottom: tokens.spacing.xs },
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  option: {
    flexGrow: 0,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: tokens.sizes.touchTarget,
    minWidth: tokens.sizes.touchTarget,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabs: {
    backgroundColor: tokens.colors.surface,
    borderColor: tokens.colors.border,
    borderWidth: 1,
    borderRadius: tokens.radii.card,
    padding: tokens.spacing.xs,
  },
  tab: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: 'transparent',
    borderRadius: tokens.radii.button,
  },
  selected: { backgroundColor: tokens.colors.elevated, borderColor: tokens.colors.accentText },
  pressed: { opacity: tokens.interaction.pressedOpacity },
  label: { ...tokens.typography.body, color: tokens.colors.textMuted, textAlign: 'center' },
  selectedLabel: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
});

export const webSelectorScrollbar = Platform.select({
  web: {
    alignSelf: 'stretch',
    scrollbarColor: tokens.colors.textMuted + ' ' + tokens.colors.surface,
    scrollbarWidth: 'thin',
  } as const,
});
