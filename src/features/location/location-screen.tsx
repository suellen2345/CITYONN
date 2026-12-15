import { StyleSheet, Text, View } from 'react-native';

import { BrandMark } from '@/components/brand-logo';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { EventCard } from '@/components/event-card';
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
          events.map((event) => <EventCard key={event.name} event={event} />)
        ) : (
          <CatalogEmpty loading={data === undefined} />
        )}
      </View>

      <ShowcaseBanner
        title="Anuncie no CITYONN"
        description="Divulgue sua empresa!"
        actionLabel="Anunciar Agora →"
        icon="megaphone"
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
});
