import { createContext, useContext, useState, type ReactNode } from 'react';

import { launchCatalogData, mockCatalog } from '@/services/catalog/mock-catalog';
import type { City } from '@/types';

const CatalogCityContext = createContext<
  | (typeof launchCatalogData & {
      selectCity: (city: City) => Promise<boolean>;
    })
  | null
>(null);

export function CatalogCityProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(launchCatalogData);

  async function selectCity(city: City) {
    const catalog = await mockCatalog.getCityCatalog(city.id);
    if (!catalog) return false;
    setData({ city, catalog });
    return true;
  }

  return (
    <CatalogCityContext.Provider value={{ ...data, selectCity }}>
      {children}
    </CatalogCityContext.Provider>
  );
}

export function useCatalogCity() {
  const data = useContext(CatalogCityContext);
  if (!data) throw new Error('Catálogo fora do provedor de cidade.');
  return data;
}
