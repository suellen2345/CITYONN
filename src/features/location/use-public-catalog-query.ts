import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router/react-navigation';
import { useEffect, useState } from 'react';
import { catalogEnv } from '@/config/env';
import { catalogRefreshInterval } from '@/services/catalog/catalog-refresh';
import { catalogQueryClient } from '@/services/catalog/catalog-query-client';
import { publicRpc } from '@/services/catalog/public-api';

export function usePublicCatalogQuery<K extends Parameters<typeof publicRpc>[0]>(
  name: K,
  params: Parameters<typeof publicRpc<K>>[1],
  enabled = true,
) {
  const focused = useIsFocused();
  const remote = catalogEnv.mode === 'remote' && enabled && focused;
  const term = remote && 'p_term' in params ? params.p_term : undefined;
  const [debouncedTerm, setDebouncedTerm] = useState(term);
  useEffect(() => {
    if (term === debouncedTerm) return;
    const timer = setTimeout(() => setDebouncedTerm(term), 250);
    return () => clearTimeout(timer);
  }, [term, debouncedTerm]);
  const request =
    'p_term' in params && typeof term === 'string' && typeof debouncedTerm === 'string'
      ? { ...params, p_term: debouncedTerm }
      : params;
  return useQuery(
    {
      queryKey: [name, request],
      queryFn: ({ signal }) => publicRpc(name, request, signal),
      enabled: remote && term === debouncedTerm,
      refetchInterval: ({ state }) =>
        state.status === 'error' ? 30_000 : catalogRefreshInterval(state.data, state.dataUpdatedAt),
    },
    catalogQueryClient,
  );
}
