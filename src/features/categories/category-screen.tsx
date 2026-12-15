import { StyleSheet, View } from 'react-native';

import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { EventCard } from '@/components/event-card';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { ShowcaseBanner } from '@/components/showcase-banner';
import { VisualSelector } from '@/components/visual-selector';
import { CATEGORY_PHOTOS, OFFER_PHOTOS, SHOWCASE_PHOTOS } from '@/constants/catalog-photos';
import { useLaunchCatalogData } from '@/hooks/use-launch-catalog';
import { tokens } from '@/theme';

import { CompanyCard } from './company-card';

export function CategoryScreen({ slug }: { slug: string }) {
  const data = useLaunchCatalogData();
  const catalog = data?.catalog;
  const page = catalog?.categoryPages.find((entry) => entry.slug === slug);

  if (!page || !catalog) {
    return (
      <CatalogScreen title="Categorias">
        <CatalogEmpty loading={data === undefined} />
      </CatalogScreen>
    );
  }

  const { category, banner } = page;
  const cityLabel = `${data.city.name} - ${data.city.state}`;
  const offers =
    page.variant === 'companies' && page.offerIds
      ? [
          ...catalog.dailyOffers,
          ...catalog.promotionalOffers,
          ...catalog.priceHighlights,
          ...catalog.trendingOffers,
        ].filter(({ id }) => page.offerIds?.includes(id))
      : [];

  return (
    <CatalogScreen title={category.name}>
      {page.variant === 'services' && (
        <VisualSelector
          key={category.id}
          label={category.name}
          options={['Profissionais', 'Empresas']}
          variant="tabs"
        />
      )}
      <ShowcaseBanner
        title={banner.title}
        description={banner.description}
        actionLabel="Ver ofertas →"
        actionTone="yellow"
        icon={banner.icon}
        photo={CATEGORY_PHOTOS[category.id]}
      />
      {page.variant === 'companies' && (
        <View style={styles.list}>
          <SectionTitle title="Empresas em destaque" />
          {page.companies.length > 0 ? (
            page.companies.map((company) => (
              <CompanyCard key={company.id} company={company} cityLabel={cityLabel} />
            ))
          ) : (
            <CatalogEmpty loading={false} />
          )}
        </View>
      )}
      {offers.length > 0 && (
        <View style={styles.list}>
          <SectionTitle title="Ofertas" />
          {offers.map(({ id, title, priceInCents, discountPercent }) => (
            <OfferCard
              key={id}
              title={title}
              priceInCents={priceInCents}
              discountPercent={discountPercent}
              photo={OFFER_PHOTOS[id]}
            />
          ))}
        </View>
      )}
      {page.variant === 'services' && (
        <View style={styles.list}>
          <SectionTitle title={page.sectionTitle ?? 'Empresas em destaque'} />
          {page.services.length > 0 ? (
            page.services.map((entry) => (
              <CompanyCard
                key={entry.id}
                company={entry}
                cityLabel={category.id === 'beauty' ? undefined : cityLabel}
                service={entry.service}
              />
            ))
          ) : (
            <CatalogEmpty loading={false} />
          )}
        </View>
      )}
      {page.variant === 'events' && (
        <View style={styles.list}>
          <SectionTitle title="Eventos" />
          {catalog.events.length > 0 ? (
            catalog.events.map((event) => <EventCard key={event.name} event={event} />)
          ) : (
            <CatalogEmpty loading={false} />
          )}
        </View>
      )}
      {page.variant === 'services' && page.footer && (
        <ShowcaseBanner
          title={page.footer.title}
          description={page.footer.description}
          icon="sparkles"
          photo={SHOWCASE_PHOTOS.concert}
          tone="events"
        />
      )}
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  list: { gap: tokens.spacing.sm },
});
