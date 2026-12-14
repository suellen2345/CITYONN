import { useEffect, useState } from 'react';

import type { CityCatalog } from '@/services/catalog/catalog-source';
import { mockCatalog } from '@/services/catalog/mock-catalog';
import type { City } from '@/types';

type LaunchCatalogData = { city: City; catalog: CityCatalog | null };

export function useLaunchCatalogData() {
  const [data, setData] = useState<LaunchCatalogData | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    void mockCatalog
      .listCities()
      .then(async ([city]) =>
        city ? { city, catalog: await mockCatalog.getCityCatalog(city.id) } : null,
      )
      .then(
        (data) => {
          if (active) setData(data);
        },
        () => {
          if (active) setData(null);
        },
      );

    return () => {
      active = false;
    };
  }, []);

  return data;
}

export function useLaunchCatalog() {
  const data = useLaunchCatalogData();
  return data ? data.catalog : data;
}
