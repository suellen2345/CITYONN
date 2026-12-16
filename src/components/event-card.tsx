import { useSegments, useRouter } from 'expo-router';
import { CatalogAction } from './catalog-action';
import { StyleSheet, Text, View } from 'react-native';

import { SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import type { CatalogEvent } from '@/services/catalog/catalog-source';
import { publicDetailPath } from '@/features/navigation/public-tabs';
import { tokens } from '@/theme';

import { CatalogPhoto } from './catalog-photo';

export function EventCard({ event, compact = false }: { event: CatalogEvent; compact?: boolean }) {
  const router = useRouter();
  const segments = useSegments();
  return (
    <View style={styles.event}>
      <CatalogPhoto source={SHOWCASE_PHOTOS.concert} style={styles.eventImage} />
      <View style={styles.copy}>
        <Text style={styles.name}>{event.name}</Text>
        <Text style={styles.detail}>{event.dateLabel}</Text>
        {!!event.venue && <Text style={styles.detail}>{event.venue}</Text>}
        {!compact && <Text style={styles.detail}>{event.description}</Text>}
        <CatalogAction
          label="Ver detalhes"
          accessibilityLabel={'Ver detalhes de ' + event.name}
          tone="text"
          onPress={() =>
            router.navigate({
              pathname: publicDetailPath(segments, 'eventos/[id]'),
              params: { id: event.id },
            })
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
  eventImage: {
    width: tokens.sizes.brandMarkLarge,
    height: tokens.sizes.brandMarkLarge,
    borderRadius: tokens.radii.button,
    backgroundColor: tokens.colors.elevated,
  },
  detail: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
