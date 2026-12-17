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
  const offers = page ? categoryOffers(catalog, page) : [];

  return (
    <CatalogScreen
      title={page ? 'Ofertas de ' + page.category.name : 'Ofertas da categoria'}
      showBack
      editorial
    >
      {offers.length ? (
        offers.map((offer) => (
          <OfferCard
            key={offer.id}
            {...offer}
            onOpen={() => publication.promotion(offer.id)}
            photo={offer.mediaId ? OFFER_PHOTOS[offer.mediaId] : undefined}
          />
        ))
      ) : (
        <CatalogEmpty
          message={
            page ? 'Nenhuma oferta disponível nesta categoria.' : 'Categoria não encontrada.'
          }
        />
      )}
    </CatalogScreen>
  );
}
