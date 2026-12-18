import type { City } from '@/types';

import { PASSOS } from './catalog-fixtures';
import { createCommercialDemoRecords } from './commercial-demo';
import { projectCity } from './catalog-queries';
import type { CatalogSource } from './catalog-source';

// Datas relativas mantêm a demonstração útil em cada execução.
const records = createCommercialDemoRecords(Date.now());

export function getDemoCityCatalog(cityId: string, now = Date.now()) {
  return projectCity(records, cityId, now);
}

const initialCatalog = getDemoCityCatalog(PASSOS.id);
if (!initialCatalog) throw new Error('Cidade inicial indisponível.');
export const launchCatalogData: { city: City; catalog: typeof initialCatalog } = {
  city: PASSOS,
  catalog: initialCatalog,
};

export const mockCatalog: CatalogSource = {
  async listCities() {
    return records.cities.filter((city) => city.enabled);
  },
  async getCityCatalog(cityId) {
    return getDemoCityCatalog(cityId);
  },
};
