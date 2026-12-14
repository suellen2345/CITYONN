import { StyleSheet, Text, View } from 'react-native';

import { BrandMark } from '@/components/brand-logo';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { ShowcaseBanner } from '@/components/showcase-banner';
import { useLaunchCatalogData } from '@/hooks/use-launch-catalog';
import { tokens } from '@/theme';

import { IllustratedMap } from './illustrated-map';

export function LocationScreen() {
  const data = useLaunchCatalogData();
  const events = data?.catalog?.events ?? [];

  return (
    <CatalogScreen title="Minha Localização">
      <View style={styles.location}>
        <IllustratedMap />
        <View style={styles.locationCard}>
          <BrandMark />
          <View style={styles.copy}>
            {data && (
              <Text style={styles.name}>
                {data.city.name} - {data.city.state}
              </Text>
            )}
            <Text style={styles.here}>Você está aqui!</Text>
          </View>
        </View>
      </View>

      <View style={styles.events}>
        <SectionTitle title="Eventos" />
        {events.length > 0 ? (
          events.map((event) => (
            <View key={event.name} style={styles.event}>
              <View aria-hidden style={styles.eventImage}>
                <Text aria-hidden style={styles.eventIcon}>
                  ♪
                </Text>
              </View>
              <View style={styles.copy}>
                <Text style={styles.name}>{event.name}</Text>
                <Text style={styles.detail}>{event.dateLabel}</Text>
                <Text style={styles.detail}>{event.description}</Text>
                <Text style={styles.detailsLabel}>Ver detalhes →</Text>
              </View>
            </View>
          ))
        ) : (
          <CatalogEmpty loading={data === undefined} />
        )}
      </View>

      <ShowcaseBanner
        title="Anuncie no CITYONN"
        description="Divulgue sua empresa!"
        actionLabel="Anunciar Agora →"
        symbol="◁"
        tone="advertise"
      />
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  location: { gap: tokens.spacing.sm },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.surface,
    padding: tokens.spacing.md,
  },
  copy: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.xs },
  name: { ...tokens.typography.emphasis, color: tokens.colors.text },
  here: { ...tokens.typography.emphasis, color: tokens.colors.brandHighlight },
  events: { gap: tokens.spacing.sm },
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
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.events,
    backgroundImage: tokens.gradients.events,
  },
  eventIcon: { ...tokens.typography.display, color: tokens.colors.text },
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
