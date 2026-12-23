import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { CatalogPhoto } from '@/components/catalog-photo';
import { CATEGORY_PHOTOS } from '@/constants/catalog-photos';
import { PriceText } from '@/components/price-text';
import type { CategoryCompany, CategoryService } from '@/services/catalog/catalog-source';
import { commercialImageSource } from '@/services/catalog/public-api';
import { tokens } from '@/theme';

type CompanyCardProps = {
  company: CategoryCompany;
  cityLabel?: string;
  context?: string;
  logoId?: string;
  service?: CategoryService['service'];
  onPress?: (companyId: CategoryCompany['id']) => void;
  accessibilityLabel?: string;
};

export function CompanyCard({
  company,
  cityLabel,
  context,
  logoId,
  service,
  onPress,
  accessibilityLabel,
}: CompanyCardProps) {
  const initials = company.name
    .split(' ')
    .slice(0, 2)
    .map((word) => word.charAt(0).toLocaleUpperCase('pt-BR'))
    .join('');

  const logo = commercialImageSource(logoId) ?? (logoId ? CATEGORY_PHOTOS[logoId] : undefined);
  const content = (
    <>
      {logo ? (
        <CatalogPhoto source={logo} style={styles.avatar} resizeMode="contain" />
      ) : (
        <View aria-hidden style={styles.avatar}>
          <Text aria-hidden style={styles.initials}>
            {initials}
          </Text>
        </View>
      )}
      <View style={styles.details}>
        <Text style={[styles.name, context && styles.discoveryName]}>{company.name}</Text>
        {context && <Text style={styles.context}>{context}</Text>}
        {cityLabel && <Text style={styles.city}>{cityLabel}</Text>}
        {service?.priceInCents !== undefined && (
          <PriceText priceInCents={service.priceInCents} tone="offer" />
        )}
      </View>
      {!!onPress && <AppIcon name="chevron-right" size={18} color={tokens.colors.textSecondary} />}
    </>
  );

  if (!onPress)
    return <View style={[styles.card, cityLabel && context && styles.addressCard]}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? company.name}
      onPress={() => onPress(company.id)}
      style={({ pressed }) => [
        styles.card,
        context && styles.discoveryCard,
        cityLabel && context && styles.addressCard,
        pressed && styles.pressed,
      ]}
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
  discoveryCard: {
    borderWidth: 0,
    backgroundColor: tokens.colors.card,
    padding: tokens.spacing.md,
  },
  addressCard: { flexWrap: 'nowrap' },
  discoveryName: tokens.typography.emphasis,
  context: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
  pressed: { backgroundColor: tokens.colors.background },
  avatar: {
    width: tokens.sizes.touchTarget,
    height: tokens.sizes.touchTarget,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: tokens.radii.button,
    backgroundColor: tokens.colors.elevated,
  },
  initials: { ...tokens.typography.emphasis, color: tokens.colors.brandAccent },
  details: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
  name: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  city: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
