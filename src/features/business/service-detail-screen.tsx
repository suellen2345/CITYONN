import { StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogPhoto } from '@/components/catalog-photo';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { PriceText } from '@/components/price-text';
import { OFFER_PHOTOS } from '@/constants/catalog-photos';
import { useCatalogCity } from '@/features/location/catalog-city';
import { resolveService } from '@/services/catalog/business-discovery';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { CatalogQueryState } from '@/components/catalog-query-state';
import { addCards, projectContacts } from '@/services/catalog/remote-projections';
import { commercialImageSource } from '@/services/catalog/public-api';
import { tokens } from '@/theme';

import { ContactChannels } from './contact-channels';
import { ATTENDANCE_LABELS, ServicePrice } from './service-card';
import { useBusinessNavigation } from './use-business-navigation';

export function ServiceDetailScreen({
  id,
  fromSearch = false,
}: {
  id: string;
  fromSearch?: boolean;
}) {
  const { catalog, city } = useCatalogCity();
  const navigation = useBusinessNavigation(city.id, fromSearch);
  const remote = usePublicCatalogQuery('get_service_listing_v1', {
    p_city_id: city.id,
    p_listing_id: id,
  });
  if ((remote.isFetching && !remote.data) || remote.isError)
    return (
      <CatalogScreen title="Serviço" showBack editorial>
        <CatalogQueryState query={remote} />
      </CatalogScreen>
    );
  const details = resolveService(
    remote.data
      ? {
          ...addCards(catalog, [remote.data]),
          contacts: projectContacts(remote.data.advertiser.id, remote.data.contacts),
        }
      : catalog,
    id,
  );
  if (!details)
    return (
      <CatalogScreen title="Serviço indisponível" showBack editorial>
        <CatalogEmpty message="Este serviço não está disponível na cidade selecionada." />
      </CatalogScreen>
    );
  const { service, business, category, subcategory, promotion } = details;
  const attendance = service.attendance ?? business.profile.attendance;
  const area = service.serviceArea ?? business.profile.serviceArea;
  const date = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: city.timezone,
  });
  return (
    <CatalogScreen
      title={service.name}
      subtitle={city.name + ' – ' + city.state}
      showBack
      editorial
    >
      <View style={styles.hero}>
        <CatalogPhoto
          fallbackIcon="briefcase"
          source={
            commercialImageSource(service.media?.id) ??
            (service.media ? OFFER_PHOTOS[service.media.id] : undefined)
          }
          style={styles.photo}
        />
        <View style={styles.body}>
          <Text style={styles.name}>{business.profile.name}</Text>
          <Text style={styles.copy}>
            {[category?.name, subcategory?.name].filter(Boolean).join(' · ')}
          </Text>
          {promotion && service.priceMode !== 'quote' && (
            <PriceText priceInCents={promotion.previousPriceInCents} tone="previous" />
          )}
          <ServicePrice service={service} />
          {promotion && service.priceMode !== 'quote' && (
            <Text style={styles.copy}>
              -{promotion.discountPercent}% · Até {date.format(new Date(promotion.validUntil))}
            </Text>
          )}
        </View>
      </View>
      {!!service.description && <Text style={styles.copy}>{service.description}</Text>}
      {!!service.conditions && <Text style={styles.copy}>{service.conditions}</Text>}
      {!!attendance?.length && (
        <Text style={styles.copy}>
          Atendimento: {attendance.map((mode) => ATTENDANCE_LABELS[mode]).join(' · ')}
        </Text>
      )}
      {!!area && <Text style={styles.copy}>Área de atendimento: {area}</Text>}
      <CatalogAction
        label="Ver perfil do prestador"
        tone="neutral"
        onPress={() => navigation.profile(business.profile.id)}
      />
      <ContactChannels key={business.profile.id} contacts={business.contacts} />
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.card,
  },
  body: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  photo: {
    width: tokens.sizes.bottomBar,
    height: tokens.sizes.bottomBar,
    borderRadius: tokens.radii.button,
  },
  name: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  copy: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
