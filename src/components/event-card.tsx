import { useRouter } from 'expo-router';
import { CatalogAction } from './catalog-action';
import { StyleSheet, Text, View } from 'react-native';

import { SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import type { CatalogEvent } from '@/services/catalog/catalog-source';
import { tokens } from '@/theme';

import { CatalogPhoto } from './catalog-photo';

export function EventCard({ event }: { event: CatalogEvent }) {
  const router = useRouter();
  return (
    <View style={styles.event}>
      <CatalogPhoto source={SHOWCASE_PHOTOS.concert} style={styles.eventImage} />
      <View style={styles.copy}>
        <Text style={styles.name}>{event.name}</Text>
        <Text style={styles.detail}>{event.dateLabel}</Text>
        <Text style={styles.detail}>{event.description}</Text>
        <CatalogAction
          label="Ver detalhes"
          tone="text"
          onPress={() => router.push({ pathname: '/eventos/[id]', params: { id: event.id } })}
        />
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
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radii.card,
    padding: tokens.spacing.cardPadding,
  },
  eventImage: {
    width: tokens.sizes.brandMarkLarge,
    height: tokens.sizes.brandMarkLarge,
    borderRadius: tokens.radii.button,
    backgroundColor: tokens.colors.surfaceElevated,
  },
  detail: { ...tokens.typography.body, color: tokens.colors.textMuted },
});
