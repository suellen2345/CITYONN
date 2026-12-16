import { useSegments, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { EventCard } from '@/components/event-card';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { ShowcaseBanner } from '@/components/showcase-banner';
import { VisualSelector } from '@/components/visual-selector';
import { CATEGORY_PHOTOS, OFFER_PHOTOS } from '@/constants/catalog-photos';
import { useCatalogCity } from '@/features/location/catalog-city';
import { publicDetailPath } from '@/features/navigation/public-tabs';
import { tokens } from '@/theme';

import { categoryOffers } from './category-offers';
import { CompanyCard } from './company-card';

export function CategoryScreen({ slug }: { slug: string }) {
  const router = useRouter();
  const segments = useSegments();
  const [selection, setSelection] = useState('Empresas');
  const { city, catalog } = useCatalogCity();
  const page = catalog.categoryPages.find((entry) => entry.slug === slug);

  if (!page) {
    return (
      <CatalogScreen title="Categorias" showBack editorial>
        <CatalogEmpty message="Categoria indisponível nesta cidade." />
      </CatalogScreen>
    );
  }

  const { category, banner } = page;
  const cityLabel = `${city.name} - ${city.state}`;
  const offers = categoryOffers(catalog, page);
  const services =
    page.variant === 'services'
      ? page.services.filter(
          (entry) => entry.kind === (selection === 'Empresas' ? 'company' : 'professional'),
        )
      : [];

  function openCompany(id: string) {
    router.navigate({
      pathname: publicDetailPath(segments, 'estabelecimentos/[id]'),
      params: { id },
    });
  }

  return (
    <CatalogScreen title={category.name} showBack editorial>
      {page.variant === 'services' && (
        <VisualSelector
          key={category.id}
          label={category.name}
          options={['Profissionais', 'Empresas']}
          variant="tabs"
          selection={selection}
          onSelect={setSelection}
        />
      )}
      <ShowcaseBanner
        editorial
        title={banner.title}
        description={banner.description}
        actionLabel="Ver ofertas →"
        actionTone="yellow"
        onAction={() =>
          router.push({
            pathname: publicDetailPath(segments, 'ofertas-da-categoria/[slug]'),
            params: { slug },
          })
        }
        photo={CATEGORY_PHOTOS[category.id]}
      />
      {page.variant === 'companies' && (
        <View style={styles.list}>
          <SectionTitle compact title="Empresas da categoria" />
          {page.companies.length > 0 ? (
            page.companies.map((company) => (
              <CompanyCard
                key={company.id}
                company={company}
                cityLabel={cityLabel}
                onPress={openCompany}
              />
            ))
          ) : (
            <CatalogEmpty />
          )}
        </View>
      )}
      {offers.length > 0 && (
        <View style={styles.list}>
          <SectionTitle compact title="Ofertas" />
          {offers.map(({ id, title, priceInCents, discountPercent, mediaId }) => (
            <OfferCard
              key={id}
              title={title}
              priceInCents={priceInCents}
              discountPercent={discountPercent}
              photo={mediaId ? OFFER_PHOTOS[mediaId] : undefined}
            />
          ))}
        </View>
      )}
      {page.variant === 'services' && (
        <View style={styles.list}>
          <SectionTitle
            compact
            title={
              selection === 'Profissionais' ? 'Profissionais da categoria' : 'Empresas da categoria'
            }
          />
          {services.length > 0 ? (
            services.map((entry) => (
              <CompanyCard
                key={entry.id}
                company={entry}
                cityLabel={cityLabel}
                service={entry.service}
                onPress={openCompany}
              />
            ))
          ) : (
            <CatalogEmpty />
          )}
        </View>
      )}
      {page.variant === 'events' && (
        <View style={styles.list}>
          <SectionTitle compact title="Eventos" />
          {catalog.events.length > 0 ? (
            catalog.events.map((event) => <EventCard key={event.id} event={event} />)
          ) : (
            <CatalogEmpty />
          )}
        </View>
      )}
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  list: { gap: tokens.spacing.sm },
});
