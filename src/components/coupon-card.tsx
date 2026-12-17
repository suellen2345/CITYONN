import { Pressable, StyleSheet, Text, View } from 'react-native';

import { tokens } from '@/theme';

import { AppIcon } from './app-icon';
import { SectionTitle } from './section-title';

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
      <AppIcon name="ticket" color={tokens.colors.attention} />
      <SectionTitle compact title={benefit} />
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
  copy: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  validity: { ...tokens.typography.secondary, color: tokens.colors.attention },
});
