import { StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogScreen } from '@/components/catalog-screen';
import { PriceText } from '@/components/price-text';
import { SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import { ContactChannels } from '@/features/business/contact-channels';
import { useBusinessNavigation } from '@/features/business/use-business-navigation';
import {
  PublicationLine,
  PublicationMedia,
  PublicationUnavailable,
  publicationDate,
} from '@/features/publications/publication-ui';
import { resolveEvent } from '@/services/catalog/publication-details';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { CatalogQueryState } from '@/components/catalog-query-state';
import { addCards } from '@/services/catalog/remote-projections';
import { commercialImageSource } from '@/services/catalog/public-api';
import { tokens } from '@/theme';

import { useCatalogCity } from './catalog-city';

export function EventDetailScreen({
  id,
  fromSearch = false,
}: {
  id: string;
  fromSearch?: boolean;
}) {
  const { city, catalog } = useCatalogCity();
  const navigation = useBusinessNavigation(city.id, fromSearch);
  const remote = usePublicCatalogQuery('get_event_v1', { p_city_id: city.id, p_event_id: id });
  if ((remote.isFetching && !remote.data) || remote.isError)
    return (
      <CatalogScreen title="Evento" showBack editorial>
        <CatalogQueryState query={remote} />
      </CatalogScreen>
    );
  const detail = resolveEvent(remote.data ? addCards(catalog, [remote.data]) : catalog, id);
  if (!detail) return <PublicationUnavailable title="Evento indisponível" />;
  const { event, business } = detail;
  const category = catalog.categories.find(({ id }) => id === event.categoryId);
  const subcategory = catalog.subcategories.find(({ id }) => id === event.subcategoryId);
  const photo =
    commercialImageSource(event.media?.id) ??
    (event.media?.id === 'concert' ? SHOWCASE_PHOTOS.concert : undefined);
  return (
    <CatalogScreen title={event.name} subtitle={city.name + ' – ' + city.state} showBack editorial>
      {!!photo && (
        <View style={styles.media}>
          <PublicationMedia icon="calendar" source={photo} />
          {!remote.data && <Text style={styles.caption}>Foto ilustrativa</Text>}
        </View>
      )}
      <View style={styles.program}>
        <Text style={styles.classification}>
          {[category?.name, subcategory?.name].filter(Boolean).join(' · ')}
        </Text>
        <PublicationLine label="Início" value={publicationDate(event.startsAt, city.timezone)} />
        <PublicationLine label="Término" value={publicationDate(event.endsAt, city.timezone)} />
        <PublicationLine label="Local" value={event.venue || 'Local ainda não informado'} />
        <PublicationLine label="Endereço do evento" value={event.publicAddress} />
      </View>
      <PublicationLine label="Sobre o evento" value={event.description} />
      <PublicationLine
        label="Entrada"
        value={
          event.access === 'free'
            ? 'Gratuita'
            : event.access === 'paid'
              ? 'Paga'
              : 'Informações de entrada não divulgadas'
        }
      />
      {event.access === 'paid' && event.priceInCents !== undefined && (
        <PriceText priceInCents={event.priceInCents} />
      )}
      <PublicationLine label="Condições de participação" value={event.conditions} />
      <PublicationLine label="Organização" value={business.profile.name} />
      <CatalogAction
        label="Ver organizador"
        tone="neutral"
        style={styles.inline}
        onPress={() => navigation.profile(business.profile.id)}
      />
      <ContactChannels contacts={business.contacts} />
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  media: { gap: tokens.spacing.xs },
  caption: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  program: {
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.card,
  },
  classification: { ...tokens.typography.secondary, color: tokens.colors.accentText },
  inline: { alignSelf: 'flex-start' },
});
