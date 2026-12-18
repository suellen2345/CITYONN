import { StyleSheet, Text } from 'react-native';

import { tokens } from '@/theme';

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatPrice(priceInCents: number) {
  return BRL.format(priceInCents / 100);
}

export function PriceText({
  priceInCents,
  tone = 'default',
}: {
  priceInCents: number;
  tone?: 'default' | 'offer' | 'lowest' | 'previous';
}) {
  const price = formatPrice(priceInCents);
  const label =
    tone === 'previous' ? 'Preço anterior: ' : tone === 'offer' ? 'Preço da oferta: ' : '';
  return (
    <Text
      accessibilityLabel={label ? label + price : undefined}
      style={[styles.price, styles[tone]]}
    >
      {price}
    </Text>
  );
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
