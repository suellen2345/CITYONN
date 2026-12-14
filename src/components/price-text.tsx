import { StyleSheet, Text } from 'react-native';

import { tokens } from '@/theme';

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function PriceText({ priceInCents }: { priceInCents: number }) {
  return <Text style={styles.price}>{BRL.format(priceInCents / 100)}</Text>;
}

const styles = StyleSheet.create({
  price: { ...tokens.typography.emphasis, color: tokens.colors.text },
});
