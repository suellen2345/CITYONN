import { useState } from 'react';
import { CatalogAction } from '@/components/catalog-action';
import { CatalogQueryState } from '@/components/catalog-query-state';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { projectOffer } from '@/services/catalog/remote-projections';
import { commercialImageSource } from '@/services/catalog/public-api';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { OfferCard } from '@/components/offer-card';
import { OFFER_PHOTOS } from '@/constants/catalog-photos';
import { categoryOffers } from '@/features/categories/category-offers';
import { useBusinessNavigation } from '@/features/business/use-business-navigation';
import { useCatalogCity } from '@/features/location/catalog-city';

export function CategoryOffersScreen({ slug }: { slug: string }) {
  const { catalog } = useCatalogCity();
  const publication = useBusinessNavigation(catalog.city.id, false);
  const page = catalog.categoryPages.find((item) => item.slug === slug);
  const [cursor, setCursor] = useState<string>();
  const remote = !!catalog.isRemote;
  const list = usePublicCatalogQuery(
    'list_offers_v1',
    {
      p_city_id: catalog.city.id,
      p_category_slug: slug,
      p_cursor: cursor,
    },
    remote && !!page,
  );
  const offers = remote
    ? (list.data?.items.flatMap(projectOffer) ?? [])
    : page
      ? categoryOffers(catalog, page)
      : [];

  return (
    <CatalogScreen
      title={page ? 'Ofertas de ' + page.category.name : 'Ofertas da categoria'}
      showBack
      editorial
    >
      {remote && page && (list.isPending || list.isError) ? (
        <CatalogQueryState query={list} />
      ) : offers.length ? (
        offers.map((offer) => (
          <OfferCard
            key={offer.id}
            {...offer}
            onOpen={() => publication.promotion(offer.id)}
            photo={
              offer.mediaId
                ? (commercialImageSource(offer.mediaId) ?? OFFER_PHOTOS[offer.mediaId])
                : undefined
            }
          />
        ))
      ) : (
        <CatalogEmpty
          message={
            page ? 'Nenhuma oferta disponível nesta categoria.' : 'Categoria não encontrada.'
          }
        />
      )}
      {!!cursor && (
        <CatalogAction label="Primeira página" tone="text" onPress={() => setCursor(undefined)} />
      )}
      {!!list.data?.page_info.next_cursor && (
        <CatalogAction
          label="Próxima página"
          tone="neutral"
          onPress={() => setCursor(list.data?.page_info.next_cursor ?? undefined)}
        />
      )}
    </CatalogScreen>
  );
}
