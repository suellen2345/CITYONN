import { StyleSheet, Text, View } from 'react-native';

import { SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import type { CatalogEvent } from '@/services/catalog/catalog-source';
import { tokens } from '@/theme';

import { CatalogPhoto } from './catalog-photo';

export function EventCard({ event }: { event: CatalogEvent }) {
  return (
    <View style={styles.event}>
      <CatalogPhoto source={SHOWCASE_PHOTOS.concert} style={styles.eventImage} />
      <View style={styles.copy}>
        <Text style={styles.name}>{event.name}</Text>
        <Text style={styles.detail}>{event.dateLabel}</Text>
        <Text style={styles.detail}>{event.description}</Text>
        <Text style={styles.detailsLabel}>Ver detalhes →</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  copy: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.xs },
  name: { ...tokens.typography.emphasis, color: tokens.colors.text },
  event: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.card,
    padding: tokens.spacing.md,
  },
  eventImage: {
    width: tokens.sizes.brandMarkLarge,
    height: tokens.sizes.brandMarkLarge,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.events,
  },
  detail: { ...tokens.typography.body, color: tokens.colors.textMuted },
  detailsLabel: {
    ...tokens.typography.caption,
    color: tokens.colors.text,
    backgroundColor: tokens.colors.brand,
    backgroundImage: tokens.gradients.brand,
    paddingVertical: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.md,
    borderRadius: tokens.radii.pill,
  },
});
