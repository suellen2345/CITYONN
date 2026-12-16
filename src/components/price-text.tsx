import { StyleSheet, Text } from 'react-native';

import { tokens } from '@/theme';

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function PriceText({
  priceInCents,
  tone = 'default',
}: {
  priceInCents: number;
  tone?: 'default' | 'offer' | 'lowest' | 'previous';
}) {
  return <Text style={[styles.price, styles[tone]]}>{BRL.format(priceInCents / 100)}</Text>;
}

const styles = StyleSheet.create({
  price: tokens.typography.price,
  default: { color: tokens.colors.textPrimary },
  offer: { color: tokens.colors.accentText },
  previous: {
    ...tokens.typography.secondary,
    color: tokens.colors.textSecondary,
    textDecorationLine: 'line-through',
  },
  lowest: { color: tokens.colors.success },
});
