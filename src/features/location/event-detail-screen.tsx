import { StyleSheet, Text, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { CatalogPhoto } from '@/components/catalog-photo';
import { SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import { tokens } from '@/theme';

import { useCatalogCity } from './catalog-city';

export function EventDetailScreen({ id }: { id: string }) {
  const { catalog, city } = useCatalogCity();
  const event = catalog.events.find((item) => item.id === id);

  return (
    <CatalogScreen title={event?.name ?? 'Evento'} showBack editorial>
      {event ? (
        <View style={styles.card}>
          <CatalogPhoto source={SHOWCASE_PHOTOS.concert} style={styles.photo} />
          <Text style={styles.detail}>{event.dateLabel}</Text>
          <Text style={styles.detail}>
            {city.name} - {city.state}
          </Text>
          <Text style={styles.detail}>{event.description}</Text>
        </View>
      ) : (
        <CatalogEmpty message="Evento não encontrado." />
      )}
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: tokens.colors.surface,
    borderColor: tokens.colors.border,
    borderWidth: 1,
    borderRadius: tokens.radii.card,
    padding: tokens.spacing.cardPadding,
    gap: tokens.spacing.sm,
  },
  detail: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  photo: { width: '100%', aspectRatio: 2, borderRadius: tokens.radii.card },
});
