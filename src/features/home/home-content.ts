import type { CityCatalog } from '@/services/catalog/catalog-source';

export function selectHomeContent(catalog: CityCatalog) {
  if (catalog.remoteHome) return catalog.remoteHome;
  const categories = catalog.categories
    .filter((category) => category.homeOrder !== undefined)
    .sort((a, b) => (a.homeOrder ?? 0) - (b.homeOrder ?? 0))
    .slice(0, 5);
  const highlights = catalog.features
    .flatMap(({ target }): HomeHighlight[] => {
      if (target.kind === 'promotion') {
        const offer = catalog.promotionalOffers.find((item) => item.id === target.id);
        return offer && catalog.categoryPages.some((page) => page.category.id === offer.categoryId)
          ? [{ kind: 'promotion', offer }]
          : [];
      }
      if (target.kind === 'profile') {
        const profile = catalog.establishments.find((item) => item.id === target.id);
        return profile ? [{ kind: 'profile', profile }] : [];
      }
      const event = catalog.events.find((item) => item.id === target.id);
      return event ? [{ kind: 'event', event }] : [];
    })
    .slice(0, 4);
  const featuredOffers = new Set(
    highlights.flatMap((item) => (item.kind === 'promotion' ? [item.offer.id] : [])),
  );
  const featuredEvents = new Set(
    highlights.flatMap((item) => (item.kind === 'event' ? [item.event.id] : [])),
  );
  return {
    categories,
    offers: catalog.promotionalOffers.filter((offer) => !featuredOffers.has(offer.id)).slice(0, 4),
    highlights,
    events: catalog.upcomingEvents.filter((event) => !featuredEvents.has(event.id)).slice(0, 3),
  };
}

type HomeHighlight =
  | { kind: 'promotion'; offer: CityCatalog['promotionalOffers'][number] }
  | { kind: 'profile'; profile: CityCatalog['establishments'][number] }
  | { kind: 'event'; event: CityCatalog['events'][number] };
