import { useState } from 'react';
import { CatalogAction } from '@/components/catalog-action';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { parsePrice } from './merchant-content';

import { tokens } from '@/theme';

export function MerchantField({
  label,
  error,
  required,
  hideLabel,
  ...props
}: TextInputProps & { label: string; error?: string; required?: boolean; hideLabel?: boolean }) {
  return (
    <View style={styles.field}>
      {!hideLabel && (
        <Text style={styles.label}>
          {label}
          {required ? ' *' : ''}
        </Text>
      )}
      <TextInput
        accessibilityLabel={required ? label + ', obrigatório' : label}
        autoCorrect={false}
        placeholderTextColor={tokens.colors.textMuted}
        style={[styles.input, props.multiline && styles.multiline, !!error && styles.invalid]}
        {...props}
      />
      {!!error && (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  multiline: {
    minHeight: tokens.sizes.offerTile,
    paddingTop: tokens.spacing.md,
    textAlignVertical: 'top',
  },
  invalid: { borderColor: tokens.colors.error },
  error: { ...tokens.typography.secondary, color: tokens.colors.error },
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

export function MerchantMoneyField({
  value,
  onChangeText,
  ...props
}: Parameters<typeof MerchantField>[0] & {
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <MerchantField
      {...props}
      value={value}
      keyboardType="decimal-pad"
      maxLength={20}
      placeholder="Ex.: 29,90"
      onChangeText={(next) => onChangeText(next.replace(/[^\d,.]/g, ''))}
      onBlur={() => {
        try {
          const amount = parsePrice(value);
          onChangeText(
            new Intl.NumberFormat('pt-BR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }).format(amount / 100),
          );
        } catch {
          // Mantém a entrada inválida para que a pessoa possa corrigir.
        }
      }}
    />
  );
}
