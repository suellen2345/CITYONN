import { StyleSheet, Text } from 'react-native';

import { CatalogScreen } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { useCatalogCity } from '@/features/location/catalog-city';
import { tokens } from '@/theme';

export function HelpScreen() {
  return (
    <CatalogScreen title="Ajuda e Suporte" showBack>
      <SectionTitle title="Como usar" />
      <Text style={styles.copy}>
        Use Pesquisar para comparar preços e Ofertas para ver as promoções da sua cidade.
      </Text>
      <SectionTitle title="Atendimento" />
      <Text style={styles.copy}>
        O atendimento por WhatsApp ainda não está disponível nesta demonstração.
      </Text>
    </CatalogScreen>
  );
}

export function AboutScreen() {
  const { city } = useCatalogCity();
  return (
    <CatalogScreen title="Sobre o CITYONN" showBack>
      <Text style={styles.copy}>
        O CITYONN reúne ofertas e comparações de preços em {city.name} - {city.state}.
      </Text>
      <Text style={styles.copy}>
        Os dados desta demonstração são fictícios. A compra acontece no estabelecimento.
      </Text>
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  copy: { ...tokens.typography.body, color: tokens.colors.text },
});
