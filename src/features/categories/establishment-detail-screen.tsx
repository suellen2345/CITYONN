import { StyleSheet, Text } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { useCatalogCity } from '@/features/location/catalog-city';
import { tokens } from '@/theme';

export function EstablishmentDetailScreen({ id }: { id: string }) {
  const { catalog, city } = useCatalogCity();
  const company = catalog.establishments.find((entry) => entry.id === id);
  const services = catalog.services.filter((entry) => entry.establishmentId === id);
  const listings = catalog.listings.filter((entry) => entry.establishmentId === id);

  return (
    <CatalogScreen title={company?.name ?? 'Estabelecimento'} showBack editorial>
      {company ? (
        <>
          <Text style={styles.city}>
            {city.name} - {city.state}
          </Text>
          <SectionTitle compact title="Anúncios" />
          {listings.map((listing) => (
            <OfferCard
              key={listing.id}
              title={listing.name}
              priceInCents={listing.effectivePriceInCents}
              validityLabel={
                listing.stale
                  ? 'Preço desatualizado · ' +
                    new Intl.DateTimeFormat('pt-BR', { timeZone: city.timezone }).format(
                      new Date(listing.priceConfirmedAt),
                    )
                  : undefined
              }
              photo={listing.media ? PRODUCT_PHOTOS[listing.media.id] : undefined}
            />
          ))}
          {services.map((entry) => (
            <OfferCard
              key={entry.id}
              title="Serviço anunciado"
              priceInCents={entry.effectivePriceInCents}
            />
          ))}
          {!listings.length && !services.length && (
            <CatalogEmpty message="Nenhum anúncio neste estabelecimento." />
          )}
        </>
      ) : (
        <CatalogEmpty message="Estabelecimento não encontrado." />
      )}
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  city: { ...tokens.typography.body, color: tokens.colors.textMuted },
});
