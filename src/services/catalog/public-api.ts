import { createClient } from '@supabase/supabase-js';
import { catalogEnv, env } from '@/config/env';
import { ApiError } from '@/services/api/errors';

import type * as DTO from './transport/public-v1';
import * as validators from './transport/public-v1.cjs';

type CityParams = { p_city_id: string };
type Contracts = {
  get_cities_v1: [{ p_limit?: number; p_cursor?: string }, DTO.PublicPageV1<DTO.PublicCityV1>];
  get_categories_v1: [Record<string, never>, DTO.PublicCategoriesV1];
  get_home_v1: [CityParams, DTO.PublicHomeV1];
  get_explore_v1: [CityParams, DTO.PublicExploreV1];
  get_category_content_v1: [DTO.PublicCategoryContentParamsV1, DTO.PublicCatalogResultV1];
  search_public_catalog_v1: [DTO.PublicSearchParamsV1, DTO.PublicCatalogResultV1];
  get_public_advertiser_v1: [DTO.PublicAdvertiserParamsV1, DTO.PublicAdvertiserV1];
  get_advertiser_content_v1: [DTO.PublicAdvertiserContentParamsV1, DTO.PublicAdvertiserContentV1];
  get_service_listing_v1: [DTO.PublicListingParamsV1, DTO.PublicServiceListingV1];
  get_product_listing_v1: [DTO.PublicListingParamsV1, DTO.PublicProductListingV1];
  get_catalog_product_v1: [DTO.PublicCatalogProductParamsV1, DTO.PublicCatalogProductV1];
  get_price_comparison_v1: [DTO.PublicCatalogProductParamsV1, DTO.PublicPriceComparisonV1];
  list_comparable_products_v1: [
    DTO.PublicComparableProductsParamsV1,
    DTO.PublicComparableProductsV1,
  ];
  list_offers_v1: [DTO.PublicOffersParamsV1, DTO.PublicOffersV1];
  get_promotion_v1: [DTO.PublicPromotionParamsV1, DTO.PublicPromotionV1];
  list_coupons_v1: [DTO.PublicCouponsParamsV1, DTO.PublicCouponsV1];
  get_coupon_v1: [DTO.PublicCouponParamsV1, DTO.PublicCouponV1];
  list_events_v1: [DTO.PublicEventsParamsV1, DTO.PublicEventsV1];
  get_event_v1: [DTO.PublicEventParamsV1, DTO.PublicEventDetailV1];
  get_map_locations_v1: [DTO.PublicMapLocationsParamsV1, DTO.PublicMapLocationsV1];
};

const validation: { [K in keyof Contracts]: (value: unknown) => value is Contracts[K][1] } = {
  get_cities_v1: validators.isCityPageV1,
  get_categories_v1: validators.isCategoriesV1,
  get_home_v1: validators.isHomeV1,
  get_explore_v1: validators.isExploreV1,
  get_category_content_v1: validators.isCatalogResultV1,
  search_public_catalog_v1: validators.isCatalogResultV1,
  get_public_advertiser_v1: validators.isPublicAdvertiserV1,
  get_advertiser_content_v1: validators.isAdvertiserContentV1,
  get_service_listing_v1: validators.isServiceListingV1,
  get_product_listing_v1: validators.isProductListingV1,
  get_catalog_product_v1: validators.isCatalogProductV1,
  get_price_comparison_v1: validators.isPriceComparisonV1,
  list_comparable_products_v1: validators.isComparableProductsV1,
  list_offers_v1: validators.isPublicOffersV1,
  get_promotion_v1: validators.isPublicPromotionV1,
  list_coupons_v1: validators.isPublicCouponsV1,
  get_coupon_v1: validators.isPublicCouponV1,
  list_events_v1: validators.isPublicEventsV1,
  get_event_v1: validators.isPublicEventDetailV1,
  get_map_locations_v1: validators.isPublicMapLocationsV1,
};

type PublicDatabase = {
  api: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: { [K in keyof Contracts]: { Args: Contracts[K][0]; Returns: unknown } };
  };
};

function createPublicClient(url: string, key: string) {
  return createClient<PublicDatabase, 'api'>(url, key, {
    db: { schema: 'api' },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

let client: ReturnType<typeof createPublicClient> | undefined;

export async function publicRpc<K extends keyof Contracts>(
  name: K,
  params: Contracts[K][0],
  signal?: AbortSignal,
): Promise<Contracts[K][1] | null> {
  if (!catalogEnv.url || !catalogEnv.key) {
    throw new ApiError({ kind: 'config', message: 'Configure o acesso público ao cityonn-dev.' });
  }
  client ??= createPublicClient(catalogEnv.url, catalogEnv.key);
  const controller = new AbortController();
  const cancel = () => controller.abort();
  const timeout = setTimeout(cancel, env.apiTimeoutMs);
  signal?.addEventListener('abort', cancel);
  if (signal?.aborted) cancel();
  const { data, error, status } = await Promise.resolve(
    client.rpc(name, params).abortSignal(controller.signal),
  )
    .then(
      (result) => result,
      (cause: unknown) => {
        throw new ApiError({
          kind: 'network',
          message: 'Não foi possível consultar o catálogo.',
          cause,
        });
      },
    )
    .finally(() => {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', cancel);
    });
  if (error) {
    if (error.code === 'PT404') return null;
    throw new ApiError({
      kind: signal?.aborted
        ? 'aborted'
        : controller.signal.aborted
          ? 'timeout'
          : status
            ? 'http'
            : 'network',
      status,
      message: 'Não foi possível consultar o catálogo.',
    });
  }

  const validate = validation[name];
  if (validate(data)) {
    const expected = 'p_city_id' in params ? params.p_city_id : undefined;
    const actual =
      'city_id' in data
        ? data.city_id
        : 'city' in data && typeof data.city === 'object' && data.city && 'id' in data.city
          ? data.city.id
          : undefined;
    if (actual === expected) return data;
  }
  throw new ApiError({ kind: 'invalid-response', message: 'Resposta inválida do catálogo.' });
}

export function commercialImageSource(id: string | undefined) {
  if (
    catalogEnv.mode !== 'remote' ||
    !catalogEnv.url ||
    !id ||
    !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)
  )
    return undefined;
  return { uri: catalogEnv.url + '/functions/v1/commercial-images-v1/public/' + id };
}
