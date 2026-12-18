import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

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

  const selection = useRef(0);

  useEffect(() => {
    let active = true;
    const timer = setInterval(async () => {
      const request = selection.current;
      const catalog = await mockCatalog.getCityCatalog(data.city.id);
      if (active && catalog && request === selection.current) {
        setData((current) =>
          current.city.id === catalog.city.id && catalog.projectedAt >= current.catalog.projectedAt
            ? { city: current.city, catalog }
            : current,
        );
      }
    }, 30_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [data.city.id]);

  const selectCity = useCallback(async (city: City) => {
    const request = ++selection.current;
    const catalog = await mockCatalog.getCityCatalog(city.id);
    if (!catalog || request !== selection.current) return false;
    setData({ city, catalog });
    return true;
  }, []);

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
