import { useEffect, useState } from 'react';

import type { CityCatalog } from '@/services/catalog/catalog-source';
import { mockCatalog } from '@/services/catalog/mock-catalog';

export function useLaunchCatalog() {
  const [catalog, setCatalog] = useState<CityCatalog | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    void mockCatalog
      .listCities()
      .then(([city]) => (city ? mockCatalog.getCityCatalog(city.id) : null))
      .then(
        (data) => {
          if (active) setCatalog(data);
        },
        () => {
          if (active) setCatalog(null);
        },
      );

    return () => {
      active = false;
    };
  }, []);

  return catalog;
}
