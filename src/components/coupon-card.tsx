import { Pressable, StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';

import { AppIcon } from './app-icon';

export function CouponCard({
  benefit,
  advertiser,
  conditions,
  validity,
  onOpen,
}: {
  benefit: string;
  advertiser?: string;
  conditions?: string;
  validity: string;
  onOpen?: () => void;
}) {
  const Card = onOpen ? Pressable : View;
  return (
    <Card
      style={styles.card}
      onPress={onOpen}
      accessibilityRole={onOpen ? 'link' : undefined}
      accessibilityLabel={onOpen ? 'Ver cupom: ' + benefit : undefined}
    >
      <View style={styles.heading}>
        <AppIcon name="ticket" color={tokens.colors.attention} />
        <Text style={styles.benefit}>{benefit}</Text>
      </View>
      {!!advertiser && <Text style={styles.copy}>{advertiser}</Text>}
      {!!conditions && <Text style={styles.copy}>{conditions}</Text>}
      <Text style={styles.validity}>{validity}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: tokens.spacing.sm,
    padding: tokens.spacing.lg,
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.card,
    borderLeftWidth: 2,
    borderLeftColor: tokens.colors.attention,
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  benefit: { ...tokens.typography.section, flex: 1, color: tokens.colors.attention },
  copy: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  validity: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
});
