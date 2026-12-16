import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { mockCatalog } from '@/services/catalog/mock-catalog';
import type { City } from '@/types';
import { AppIcon } from '@/components/app-icon';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { EventCard } from '@/components/event-card';
import { SectionTitle } from '@/components/section-title';
import { ShowcaseBanner } from '@/components/showcase-banner';
import { useCatalogCity } from '@/features/location/catalog-city';
import { tokens } from '@/theme';

import { IllustratedMap } from './illustrated-map';

export function LocationScreen() {
  const router = useRouter();
  const [cities, setCities] = useState<readonly City[]>();
  const [cityError, setCityError] = useState(false);
  const { city, catalog, selectCity } = useCatalogCity();
  const events = catalog.events;

  return (
    <CatalogScreen title="Minha Localização" editorial>
      <View style={styles.location}>
        <IllustratedMap />
        <View style={styles.locationCard}>
          <AppIcon name="map-pin" color={tokens.colors.primary} />
          <View style={styles.copy}>
            <Text style={styles.name}>
              {city.name} - {city.state}
            </Text>
            <Text style={styles.here}>Mapa ilustrativo de demonstração</Text>
          </View>
        </View>
      </View>

      {cities ? (
        <View style={styles.events}>
          <SectionTitle compact title="Escolha uma cidade" />
          {cities.map((option) => (
            <CatalogAction
              key={option.id}
              label={option.name + ' - ' + option.state}
              onPress={async () => {
                const selected = await selectCity(option);
                setCityError(!selected);
                if (selected) setCities(undefined);
              }}
            />
          ))}
          <CatalogAction label="Cancelar" tone="neutral" onPress={() => setCities(undefined)} />
        </View>
      ) : (
        <CatalogAction
          label="Escolher cidade"
          tone="secondary"
          onPress={async () => {
            setCityError(false);
            setCities(await mockCatalog.listCities());
          }}
        />
      )}
      {cityError && <CatalogEmpty message="Cidade indisponível." />}

      <View style={styles.events}>
        <SectionTitle compact title="Eventos" />
        {events.length > 0 ? (
          events.map((event) => <EventCard key={event.id} event={event} />)
        ) : (
          <CatalogEmpty />
        )}
      </View>

      <ShowcaseBanner
        editorial
        title="Anuncie no CITYONN"
        description="Divulgue sua empresa!"
        actionLabel="Anunciar Agora →"
        onAction={() => router.push('/cadastro-de-empresa')}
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
    borderWidth: 1,
    borderColor: tokens.colors.border,
    padding: tokens.spacing.cardPadding,
  },
  copy: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.xs },
  name: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  here: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  events: { gap: tokens.spacing.sm },
});
