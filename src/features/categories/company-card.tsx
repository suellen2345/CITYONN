import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PriceText } from '@/components/price-text';
import type { CategoryCompany, CategoryService } from '@/services/catalog/catalog-source';
import { tokens } from '@/theme';

type CompanyCardProps = {
  company: CategoryCompany;
  cityLabel?: string;
  service?: CategoryService['service'];
  onPress?: (companyId: CategoryCompany['id']) => void;
};

export function CompanyCard({ company, cityLabel, service, onPress }: CompanyCardProps) {
  const initials = company.name
    .split(' ')
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('');

  const content = (
    <>
      <View aria-hidden style={styles.avatar}>
        <Text aria-hidden style={styles.initials}>
          {initials}
        </Text>
      </View>
      <View style={styles.details}>
        <Text style={styles.name}>{company.name}</Text>
        {cityLabel && <Text style={styles.city}>{cityLabel}</Text>}
        {service?.priceInCents !== undefined && (
          <PriceText priceInCents={service.priceInCents} tone="offer" />
        )}
      </View>
    </>
  );

  if (!onPress) return <View style={styles.card}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={company.name}
      onPress={() => onPress(company.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.md,
    padding: tokens.spacing.cardPadding,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  pressed: { backgroundColor: tokens.colors.background },
  avatar: {
    width: tokens.sizes.touchTarget,
    height: tokens.sizes.touchTarget,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.elevated,
  },
  initials: { ...tokens.typography.emphasis, color: tokens.colors.brandAccent },
  details: { flexGrow: 1, flexShrink: 1 },
  name: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  city: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
