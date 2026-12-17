import { useSegments, useRouter } from 'expo-router';
import { CatalogAction } from './catalog-action';
import { StyleSheet, Text, View } from 'react-native';

import { SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import type { CatalogEvent } from '@/services/catalog/catalog-source';
import { publicDetailPath } from '@/features/navigation/public-tabs';
import { tokens } from '@/theme';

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
  return (
    <View style={[styles.event, compact && styles.feature]}>
      <CatalogPhoto
        source={event.media?.id === 'concert' ? SHOWCASE_PHOTOS.concert : undefined}
        style={[styles.eventImage, compact && styles.featureImage]}
      />
      <View style={styles.copy}>
        <Text style={styles.name}>{event.name}</Text>
        <Text style={[styles.detail, compact && styles.date]}>{dateLabel ?? event.dateLabel}</Text>
        {!!event.venue && <Text style={styles.detail}>{event.venue}</Text>}
        {!!organizerName && <Text style={styles.detail}>{organizerName}</Text>}
        {!compact && <Text style={styles.detail}>{event.description}</Text>}
        <CatalogAction
          label="Ver detalhes"
          accessibilityLabel={'Ver detalhes de ' + event.name}
          tone="text"
          onPress={
            onOpen ??
            (() =>
              router.navigate({
                pathname: publicDetailPath(segments, 'eventos/[id]'),
                params: { id: event.id },
              }))
          }
        />
      </View>
    </View>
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
  feature: { borderWidth: 0, backgroundColor: tokens.colors.card, padding: tokens.spacing.md },
  featureImage: { width: '39%', height: tokens.sizes.bottomBar * 2 },
  date: { ...tokens.typography.secondary, color: tokens.colors.accentText },
  eventImage: {
    width: tokens.sizes.brandMarkLarge,
    height: tokens.sizes.brandMarkLarge,
    borderRadius: tokens.radii.button,
    backgroundColor: tokens.colors.elevated,
  },
  detail: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
