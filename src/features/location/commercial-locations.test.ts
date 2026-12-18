import { createDemoRecords, PASSOS } from '@/services/catalog/catalog-fixtures';
import { projectCity } from '@/services/catalog/catalog-queries';

import {
  commercialLocations,
  filterCommercialLocations,
  markerInRegion,
} from './commercial-locations';

const now = Date.parse('2026-01-10T12:00:00Z');
const records = createDemoRecords(now);
const catalog = projectCity(records, PASSOS.id, now)!;
const first = { ...catalog.mapLocations[0]!, id: 'centro', address: 'Praça do Centro' };
const second = { ...first, id: 'norte', address: 'Rua Norte', latitude: first.latitude + 0.01 };

it('gera marcadores estáveis por unidade do mesmo perfil e exclui locais inelegíveis', () => {
  const entries = commercialLocations({
    ...catalog,
    mapLocations: [
      first,
      second,
      { ...first, businessId: 'ausente' },
      { ...first, public: false },
      { ...first, confirmed: false },
      { ...first, longitude: Infinity },
      { ...first, cityId: 'outra' },
    ],
  });
  expect(entries.map(({ company }) => company.id)).toEqual([first.businessId, first.businessId]);
  expect(new Set(entries.map(({ marker }) => marker.id)).size).toBe(2);
  expect(entries[0]?.marker).toMatchObject({
    businessId: first.businessId,
    label: expect.stringContaining('Praça do Centro'),
  });
  expect(
    commercialLocations({ ...catalog, mapLocations: [{ ...first, address: 'Novo endereço' }] })[0]
      ?.marker.id,
  ).toBe(entries[0]?.marker.id);
});

it('combina busca normalizada, categoria e subcategoria no mesmo conjunto comercial', () => {
  const link = catalog.classifications.find(({ businessId }) => businessId === first.businessId)!;
  const subgroup = catalog.subcategories.find(({ categoryId }) => categoryId === link.categoryId)!;
  const entries = commercialLocations({
    ...catalog,
    classifications: [...catalog.classifications, { ...link, subcategoryId: subgroup.id }],
    mapLocations: [first, second],
  });
  const category = entries[0]?.categories[0]?.id;
  const subcategory = entries[0]?.subcategories[0]?.id;
  expect(category).toBeDefined();
  expect(subcategory).toBeDefined();
  expect(
    filterCommercialLocations(entries, '  PRACA centro ', category!, subcategory!).map(
      ({ location }) => location.id,
    ),
  ).toEqual(['centro']);
  expect(filterCommercialLocations(entries, 'norte', category!, 'ausente')).toEqual([]);
  expect(filterCommercialLocations(entries, entries[0]!.company.name, '', '')).toHaveLength(2);
});

it('usa distância quando disponível e mantém desempate por unidade', () => {
  const entries = commercialLocations({ ...catalog, mapLocations: [second, first] });
  expect(
    filterCommercialLocations(entries, '', '', '', second).map(({ location }) => location.id),
  ).toEqual(['norte', 'centro']);
  expect(
    filterCommercialLocations(entries, '', '', '').map(({ location, distance }) => [
      location.id,
      distance,
    ]),
  ).toEqual([
    ['centro', null],
    ['norte', null],
  ]);
  expect(
    markerInRegion(entries[0]!.marker, {
      center: first,
      latitudeDelta: 0.005,
      longitudeDelta: 0.005,
    }),
  ).toBe(false);
  expect(
    markerInRegion(entries[1]!.marker, {
      center: first,
      latitudeDelta: 0.005,
      longitudeDelta: 0.005,
    }),
  ).toBe(true);
});
