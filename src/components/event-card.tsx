import { useSegments, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import type { CatalogEvent } from '@/services/catalog/catalog-source';
import { publicDetailPath } from '@/features/navigation/public-tabs';
import { commercialImageSource } from '@/services/catalog/public-api';
import { tokens } from '@/theme';

import { AppIcon } from './app-icon';
import { CatalogPhoto } from './catalog-photo';

export function EventCard({
  event,
  compact = false,
  dateLabel,
  organizerName,
  onOpen,
}: {
  event: CatalogEvent;
  compact?: boolean;
  dateLabel?: string;
  organizerName?: string;
  onOpen?: () => void;
}) {
  const router = useRouter();
  const segments = useSegments();
  const photo =
    commercialImageSource(event.media?.id) ??
    (event.media?.id === 'concert' ? SHOWCASE_PHOTOS.concert : undefined);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={'Ver detalhes de ' + event.name}
      accessibilityHint={[dateLabel ?? event.dateLabel, event.venue].filter(Boolean).join(' · ')}
      onPress={
        onOpen ??
        (() =>
          router.navigate({
            pathname: publicDetailPath(segments, 'eventos/[id]'),
            params: { id: event.id },
          }))
      }
      style={({ pressed }) => [styles.event, compact && styles.feature, pressed && styles.pressed]}
    >
      <CatalogPhoto
        fallbackIcon="calendar"
        source={photo}
        style={[
          styles.eventImage,
          compact && photo && styles.featureImage,
          !photo && styles.placeholder,
        ]}
      />
      <View style={styles.copy}>
        <Text style={styles.name}>{event.name}</Text>
        <Text style={[styles.detail, compact && styles.date]}>{dateLabel ?? event.dateLabel}</Text>
        {!!event.venue && <Text style={styles.detail}>{event.venue}</Text>}
        {!!organizerName && <Text style={styles.detail}>{organizerName}</Text>}
        {!compact && <Text style={styles.detail}>{event.description}</Text>}
      </View>
      <AppIcon name="chevron-right" size={16} color={tokens.colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  copy: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.xs },
  name: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  event: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radii.card,
    padding: tokens.spacing.cardPadding,
  },
  pressed: { opacity: tokens.interaction.pressedOpacity },
  feature: { borderWidth: 0, backgroundColor: tokens.colors.card, padding: tokens.spacing.md },
  placeholder: { width: tokens.sizes.touchTarget, height: tokens.sizes.touchTarget },
  featureImage: { width: '32%', height: tokens.sizes.bottomBar * 2 },
  date: { ...tokens.typography.secondary, color: tokens.colors.accentText },
  eventImage: {
    width: tokens.sizes.brandMarkLarge,
    height: tokens.sizes.brandMarkLarge,
    borderRadius: tokens.radii.button,
    backgroundColor: tokens.colors.elevated,
  },
  detail: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
