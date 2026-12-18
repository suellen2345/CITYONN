import { openURL } from 'expo-linking';

import type { BusinessLocation } from '@/types';

import { externalDirectionsUrl, openExternalDirections } from './external-directions';

jest.mock('expo-linking', () => ({ openURL: jest.fn() }));

const location: BusinessLocation = {
  businessId: 'loja',
  cityId: 'passos',
  address: 'Endereço público',
  public: true,
  confirmed: true,
  demo: false,
  latitude: -20.72,
  longitude: -46.61,
};
const context = { cityId: 'passos', approvedBusinessId: 'loja' };

beforeEach(() => jest.clearAllMocks());

it('abre a URL universal com apenas o destino público', async () => {
  const url = externalDirectionsUrl(location, context)!;
  expect(url).toBe('https://www.google.com/maps/dir/?api=1&destination=-20.72%2C-46.61');
  await expect(openExternalDirections(location, context)).resolves.toBe(true);
  expect(openURL).toHaveBeenCalledWith(url);
});

it.each([
  { demo: true },
  { demo: undefined },
  { public: false },
  { confirmed: false },
  { latitude: NaN },
  { longitude: 181 },
  { cityId: 'outra' },
  { businessId: 'suspenso' },
])('bloqueia destino inelegível %j', async (invalid) => {
  expect(externalDirectionsUrl({ ...location, ...invalid }, context)).toBeUndefined();
  await expect(openExternalDirections({ ...location, ...invalid }, context)).resolves.toBe(false);
  expect(openURL).not.toHaveBeenCalled();
});
