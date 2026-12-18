import { createDemoRecords, PASSOS } from '@/services/catalog/catalog-fixtures';
import { projectCity } from '@/services/catalog/catalog-queries';

import {
  canOpenDirections,
  cityViewport,
  distanceMeters,
  formatDistance,
  orderByProximity,
  validCoordinates,
} from './geography';

const origin = { latitude: 0, longitude: 0 };
const east = { latitude: 0, longitude: 1 };
const now = Date.parse('2026-01-10T12:00:00Z');

it('valida coordenadas e calcula distâncias em linha reta', () => {
  expect(validCoordinates({ latitude: -90, longitude: 180 })).toBe(true);
  for (const invalid of [
    { latitude: 91, longitude: 0 },
    { latitude: 0, longitude: -181 },
    { latitude: Infinity, longitude: 0 },
    { latitude: 0, longitude: NaN },
  ])
    expect(distanceMeters(origin, invalid)).toBeNull();
  expect(distanceMeters(origin, origin)).toBe(0);
  expect(distanceMeters(origin, east)).toBeCloseTo(111194.9266, 3);
  expect(formatDistance(245)).toBe('245 m');
  expect(formatDistance(1500)).toBe('1,5 km');
});

it('ordena por distância com desempate estável e ordem alfabética sem GPS', () => {
  const entries = [
    { company: { id: 'b', name: 'Zeta' }, location: origin },
    { company: { id: 'c', name: 'Alfa' }, location: east },
    { company: { id: 'a', name: 'Zeta' }, location: origin },
  ];
  expect(orderByProximity(entries, origin).map(({ company }) => company.id)).toEqual([
    'a',
    'b',
    'c',
  ]);
  const alphabetical = orderByProximity(entries);
  expect(alphabetical.map(({ company }) => company.id)).toEqual(['c', 'a', 'b']);
  expect(alphabetical.every(({ distance }) => distance === null)).toBe(true);
});

it('usa a referência comercial quando a posição está fora da região', () => {
  const inside = { latitude: -20.71, longitude: -46.6 };
  expect(cityViewport(PASSOS, inside)).toMatchObject({
    origin: inside,
    outside: false,
    viewport: { center: inside },
  });
  expect(cityViewport(PASSOS, origin)).toEqual({
    origin: undefined,
    outside: true,
    viewport: { ...PASSOS.geography.viewport, center: PASSOS.geography.center },
  });
});

it('projeta apenas locais públicos de perfis elegíveis na cidade, com ou sem ofertas', () => {
  const records = createDemoRecords(now);
  const location = records.locations[0]!;
  const catalog = projectCity(
    {
      ...records,
      promotions: [],
      locations: [
        location,
        { ...location, cityId: 'outra' },
        { ...location, businessId: 'suspended-demo' },
        { ...location, businessId: 'service-rapido', public: false },
        { ...location, longitude: Infinity },
      ],
    },
    PASSOS.id,
    now,
  )!;
  expect(catalog.mapLocations).toEqual([location]);
  expect(catalog.establishments.some(({ id }) => id === 'service-rapido')).toBe(true);
  expect(canOpenDirections(location)).toBe(false);
  expect(canOpenDirections({ ...location, demo: false })).toBe(true);
});
