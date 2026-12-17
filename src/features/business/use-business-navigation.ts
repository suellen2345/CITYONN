import { useRouter, useSegments } from 'expo-router';

import { publicDetailPath } from '@/features/navigation/public-tabs';
import type { ProductDestination } from '@/services/catalog/product-discovery';

export function useBusinessNavigation(cityId: string, fromSearch: boolean) {
  const router = useRouter();
  const segments = useSegments();
  const search = (kind: string, id: string) =>
    router.push({ pathname: '/resultado-da-busca', params: { kind, id, cityId } });
  return {
    promotion: (id: string) =>
      fromSearch
        ? search('promocao', id)
        : router.push({ pathname: publicDetailPath(segments, 'promocoes/[id]'), params: { id } }),
    coupon: (id: string) =>
      fromSearch
        ? search('cupom', id)
        : router.push({ pathname: publicDetailPath(segments, 'cupons/[id]'), params: { id } }),
    profile: (id: string) =>
      fromSearch
        ? search('perfil', id)
        : router.navigate({
            pathname: publicDetailPath(segments, 'estabelecimentos/[id]'),
            params: { id },
          }),
    service: (id: string) =>
      fromSearch
        ? search('servico', id)
        : router.push({ pathname: publicDetailPath(segments, 'servicos/[id]'), params: { id } }),
    event: (id: string) =>
      fromSearch
        ? search('evento', id)
        : router.push({ pathname: publicDetailPath(segments, 'eventos/[id]'), params: { id } }),
    product: (params: ProductDestination) =>
      fromSearch
        ? search(params.kind, params.id)
        : router.navigate({ pathname: publicDetailPath(segments, 'produtos/[kind]/[id]'), params }),
  };
}
