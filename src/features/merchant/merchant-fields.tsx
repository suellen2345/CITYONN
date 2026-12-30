import { useState } from 'react';
import { CatalogAction } from '@/components/catalog-action';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { tokens } from '@/theme';

export function MerchantField({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCorrect={false}
        placeholderTextColor={tokens.colors.textMuted}
        style={styles.input}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: tokens.spacing.sm },
  label: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  input: {
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
    backgroundColor: tokens.colors.card,
    borderColor: tokens.colors.border,
    borderWidth: 1,
    borderRadius: tokens.radii.field,
    minHeight: tokens.sizes.touchTarget,
    paddingHorizontal: tokens.spacing.md,
  },
});

export function MerchantPasswordField(props: TextInputProps & { label: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.field}>
      <MerchantField {...props} autoCapitalize="none" secureTextEntry={!visible} />
      <CatalogAction
        label={(visible ? 'Ocultar ' : 'Mostrar ') + props.label.toLowerCase()}
        tone="text"
        onPress={() => setVisible(!visible)}
      />
    </View>
  );
}
