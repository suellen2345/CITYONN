import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';

type VisualSelectorProps = {
  options: readonly [string, ...string[]];
  label: string;
  variant: 'chips' | 'tabs';
};

export function VisualSelector({ options, label, variant }: VisualSelectorProps) {
  const [selection, setSelection] = useState(options[0]);
  const tabs = variant === 'tabs';

  return (
    <View
      accessibilityRole={tabs ? 'tablist' : undefined}
      accessibilityLabel={label}
      style={styles.group}
    >
      {options.map((option) => {
        const selected = option === selection;

        return (
          <Pressable
            key={option}
            accessibilityRole={tabs ? 'tab' : 'button'}
            aria-selected={tabs ? selected : undefined}
            aria-pressed={tabs ? undefined : selected}
            onPress={() => setSelection(option)}
            style={[styles.option, tabs && styles.tab, selected && styles.selected]}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  option: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: tokens.sizes.touchTarget,
    minWidth: tokens.sizes.touchTarget,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.surface,
  },
  tab: { flexBasis: '45%' },
  selected: { backgroundColor: tokens.colors.brand, backgroundImage: tokens.gradients.brand },
  label: { ...tokens.typography.body, color: tokens.colors.textMuted, textAlign: 'center' },
  selectedLabel: { ...tokens.typography.emphasis, color: tokens.colors.text },
});
