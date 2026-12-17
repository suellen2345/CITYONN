import { resolveBusiness } from './business-discovery';
import type { CityCatalog } from './catalog-source';
import { confirmedProduct } from './product-discovery';

export function resolvePromotion(catalog: CityCatalog, id: string) {
  const offer = catalog.promotionalOffers.find((item) => item.id === id);
  if (!offer?.advertiserId || !offer.target) return;
  const business = resolveBusiness(catalog, offer.advertiserId);
  if (!business) return;
  const target = offer.target;
  if (target.kind === 'product') {
    const listing = business.products.find(({ id }) => id === target.id);
    if (!listing) return;
    return {
      offer,
      business,
      related: { kind: 'product' as const, listing, product: confirmedProduct(catalog, listing) },
    };
  }
  const service = business.services.find(({ id }) => id === target.id);
  if (!service) return;
  return { offer, business, related: { kind: 'service' as const, service } };
}

export function resolveCoupon(catalog: CityCatalog, id: string) {
  const coupon = catalog.coupons.find((item) => item.id === id);
  const business = coupon && resolveBusiness(catalog, coupon.establishmentId);
  return coupon && business ? { coupon, business } : undefined;
}

export function resolveEvent(catalog: CityCatalog, id: string) {
  const event = catalog.events.find((item) => item.id === id);
  const business = event && resolveBusiness(catalog, event.establishmentId);
  return event && business ? { event, business } : undefined;
}
