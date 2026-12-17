import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogScreen } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { useCatalogCity } from '@/features/location/catalog-city';
import { tokens } from '@/theme';

const COMPANY_FIELDS = [
  { key: 'company', label: 'Nome da empresa' },
  { key: 'address', label: 'Endereço' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'owner', label: 'Nome do responsável' },
  { key: 'document', label: 'CPF ou CNPJ (opcional)' },
] as const;

type FieldKey = (typeof COMPANY_FIELDS)[number]['key'] | 'email' | 'password';
type FormValues = Partial<Record<FieldKey, string>>;

export function MerchantFormScreen({ register = false }: { register?: boolean }) {
  const { catalog, city } = useCatalogCity();
  const [values, setValues] = useState<FormValues>({});
  const [categories, setCategories] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [complete, setComplete] = useState(false);

  function update(key: FieldKey, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setMessage('');
  }

  function submit() {
    if (!/^[^\s@]+@[^\s@]+[.][^\s@]+$/.test(values.email?.trim() ?? '')) {
      setMessage('Informe um e-mail válido.');
      return;
    }
    if ((values.password?.length ?? 0) < 8) {
      setMessage('Use pelo menos oito caracteres na senha fictícia.');
      return;
    }
    if (register) {
      if (!values.company?.trim() || !values.address?.trim() || !values.owner?.trim()) {
        setMessage('Preencha o nome da empresa, o endereço e o nome do responsável.');
        return;
      }
      if ((values.whatsapp?.replace(/[^0-9]/g, '').length ?? 0) < 10) {
        setMessage('Informe um WhatsApp fictício com DDD.');
        return;
      }
      if (!categories.length) {
        setMessage('Selecione pelo menos uma categoria.');
        return;
      }
    }
    setValues({});
    setCategories([]);
    setMessage(
      register
        ? 'Demonstração do formulário. Nenhum cadastro foi enviado.'
        : 'Demonstração do formulário. Nenhuma sessão foi iniciada.',
    );
    setComplete(true);
  }

  function field(key: FieldKey, label: string) {
    return (
      <View key={key} style={styles.field}>
        <Text style={styles.label}>{label}</Text>
        <TextInput
          accessibilityLabel={label}
          autoCapitalize={key === 'email' || key === 'password' ? 'none' : 'sentences'}
          autoCorrect={false}
          keyboardType={
            key === 'email' ? 'email-address' : key === 'whatsapp' ? 'phone-pad' : 'default'
          }
          secureTextEntry={key === 'password'}
          value={values[key] ?? ''}
          onChangeText={(value) => update(key, value)}
          style={styles.input}
        />
      </View>
    );
  }

  return (
    <CatalogScreen
      title={register ? 'Cadastro de empresa' : 'Entrar como lojista'}
      showBack
      editorial
    >
      <Text style={styles.copy}>Demonstração para lojistas. Use dados fictícios.</Text>
      {!complete && (
        <>
          {register && (
            <>
              <Text style={styles.label}>
                Cidade: {city.name} - {city.state}
              </Text>
              {COMPANY_FIELDS.map(({ key, label }) => field(key, label))}
              <SectionTitle compact title="Categorias da empresa" />
              <View style={styles.categories}>
                {catalog.categories.map(({ id, name }) => {
                  const checked = categories.includes(id);
                  return (
                    <Pressable
                      key={id}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked }}
                      style={[styles.option, checked && styles.checked]}
                      onPress={() => {
                        setCategories((current) =>
                          current.includes(id)
                            ? current.filter((item) => item !== id)
                            : [...current, id],
                        );
                        setMessage('');
                      }}
                    >
                      <Text style={styles.label}>
                        {checked ? '✓ ' : ''}
                        {name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}
          {field('email', 'E-mail')}
          {field('password', 'Senha fictícia')}
          <CatalogAction
            label={register ? 'Simular cadastro' : 'Simular entrada'}
            onPress={submit}
          />
        </>
      )}
      {!!message && (
        <Text accessibilityLiveRegion="polite" style={styles.label}>
          {message}
        </Text>
      )}
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  field: { gap: tokens.spacing.xs },
  label: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  copy: { ...tokens.typography.body, color: tokens.colors.textMuted },
  input: {
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.field,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    minHeight: tokens.sizes.touchTarget,
    paddingHorizontal: tokens.spacing.md,
  },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  option: {
    minHeight: tokens.sizes.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: tokens.spacing.md,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.elevated,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  checked: { backgroundColor: tokens.colors.primary, borderColor: tokens.colors.primary },
});
