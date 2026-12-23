import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { CatalogPhoto } from '@/components/catalog-photo';
import { PriceText } from '@/components/price-text';
import { OFFER_PHOTOS } from '@/constants/catalog-photos';
import type { CityCatalog } from '@/services/catalog/catalog-source';
import { commercialImageSource } from '@/services/catalog/public-api';
import { tokens } from '@/theme';

export const ATTENDANCE_LABELS = { onsite: 'Presencial', home: 'Em domicílio', remote: 'Remoto' };
type Service = CityCatalog['services'][number];

export function ServicePrice({ service }: { service: Service }) {
  if (service.priceMode === 'quote' || service.effectivePriceInCents === undefined)
    return <Text style={styles.copy}>Sob consulta</Text>;
  return (
    <View style={styles.price}>
      <Text style={styles.copy}>{service.priceMode === 'from' ? 'A partir de' : 'Preço fixo'}</Text>
      <PriceText priceInCents={service.effectivePriceInCents} />
    </View>
  );
}

export function ServiceCard({
  service,
  provider,
  onOpen,
}: {
  service: Service;
  provider?: string;
  onOpen: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={'Ver serviço: ' + service.name}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onOpen}
    >
      <CatalogPhoto
        fallbackIcon="briefcase"
        source={
          commercialImageSource(service.media?.id) ??
          (service.media ? OFFER_PHOTOS[service.media.id] : undefined)
        }
        style={styles.photo}
      />
      <View style={styles.body}>
        <Text style={styles.title}>{service.name}</Text>
        {!!provider && <Text style={styles.copy}>{provider}</Text>}
        {!!service.description && (
          <Text numberOfLines={2} style={styles.copy}>
            {service.description}
          </Text>
        )}
        {!!service.attendance?.length && (
          <Text style={styles.copy}>
            {service.attendance.map((mode) => ATTENDANCE_LABELS[mode]).join(' · ')}
          </Text>
        )}
        <ServicePrice service={service} />
      </View>
      <AppIcon name="chevron-right" size={16} color={tokens.colors.textSecondary} />
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.card,
  },
  pressed: { opacity: tokens.interaction.pressedOpacity },
  body: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  price: { gap: tokens.spacing.xs },
  photo: {
    width: tokens.sizes.bottomBar,
    height: tokens.sizes.bottomBar,
    borderRadius: tokens.radii.button,
  },
  title: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  copy: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
});
