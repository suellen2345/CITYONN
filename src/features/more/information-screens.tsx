import { StyleSheet, Text, View } from 'react-native';

import { CatalogScreen } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { useCatalogCity } from '@/features/location/catalog-city';
import { tokens } from '@/theme';

export function HelpScreen() {
  return (
    <CatalogScreen title="Ajuda e Suporte" showBack editorial>
      <View style={styles.card}>
        <SectionTitle compact title="Como usar" />
        <Text style={styles.copy}>
          Use Comparar preços no Início e a aba Ofertas para consultar promoções e cupons da sua
          cidade.
        </Text>
      </View>
      <View style={styles.card}>
        <SectionTitle compact title="Atendimento" />
        <Text style={styles.copy}>
          Os canais oficiais de atendimento ainda não estão disponíveis no aplicativo.
        </Text>
      </View>
    </CatalogScreen>
  );
}

export function AboutScreen() {
  const { city } = useCatalogCity();
  return (
    <CatalogScreen title="Sobre o CITYONN" showBack editorial>
      <View style={styles.card}>
        <Text style={styles.copy}>
          O CITYONN reúne ofertas e comparações de preços em {city.name} - {city.state}.
        </Text>
        <Text style={styles.copy}>
          Os dados desta demonstração são fictícios. A compra acontece no estabelecimento.
        </Text>
      </View>
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: tokens.colors.surface,
    borderColor: tokens.colors.border,
    borderWidth: 1,
    borderRadius: tokens.radii.card,
    padding: tokens.spacing.cardPadding,
    gap: tokens.spacing.sm,
  },
  copy: { ...tokens.typography.body, color: tokens.colors.textPrimary },
});
