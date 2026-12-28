import { createClient } from '@supabase/supabase-js';

import { resolveContact } from '@/utils/contact-destination';
import { canOpenDirections } from '@/utils/geography';

import { commercialImageSource, publicRpc } from './public-api';
import { getRemoteMap } from './remote-catalog';
import { projectContacts } from './remote-projections';

jest.mock('@supabase/supabase-js', () => ({ createClient: jest.fn() }));
jest.mock('@/config/env', () => ({
  env: { apiTimeoutMs: 15000 },
  catalogEnv: { mode: 'remote', url: 'https://example.supabase.co', key: 'sb_publishable_fixture' },
}));

const cityId = '00000000-0000-4000-8000-000000000001';
const city = {
  id: cityId,
  name: 'Cidade teste',
  state: 'MG',
  slug: 'cidade-teste',
  country_code: 'BR',
  timezone: 'America/Sao_Paulo',
  center_latitude: -20,
  center_longitude: -46,
};
const home = {
  city,
  meta: { server_time: '2026-01-01T00:00:00Z' },
  categories: [],
  offers: [],
  upcoming_events: [],
  editorial_highlights: [],
};
const response = jest.fn();
const rpc = jest.fn(() => ({ abortSignal: response }));

beforeEach(() => {
  jest.mocked(createClient).mockReturnValue({ rpc } as never);
  rpc.mockClear();
  response.mockReset();
});

test('entrega DTO válido para a cidade solicitada e usa sessão anônima', async () => {
  response.mockResolvedValue({ data: home, status: 200 });
  await expect(publicRpc('get_home_v1', { p_city_id: cityId })).resolves.toEqual(home);
  expect(rpc).toHaveBeenCalledWith('get_home_v1', { p_city_id: cityId });
});

test('rejeita o DTO de outra cidade e o DTO inválido', async () => {
  response.mockResolvedValueOnce({ data: home, status: 200 });
  await expect(publicRpc('get_home_v1', { p_city_id: 'outra' })).rejects.toMatchObject({
    kind: 'invalid-response',
  });
  response.mockResolvedValueOnce({ data: { ...home, offers: null }, status: 200 });
  await expect(publicRpc('get_home_v1', { p_city_id: cityId })).rejects.toMatchObject({
    kind: 'invalid-response',
  });
});

test('distingue ausência de conteúdo e falha de rede', async () => {
  response.mockResolvedValueOnce({ data: null, status: 404, error: { code: 'PT404' } });
  await expect(publicRpc('get_home_v1', { p_city_id: cityId })).resolves.toBeNull();
  response.mockResolvedValueOnce({ data: null, status: 0, error: { message: 'offline' } });
  await expect(publicRpc('get_home_v1', { p_city_id: cityId })).rejects.toMatchObject({
    kind: 'network',
  });
});

test('resolve mídia somente pelo identificador público', () => {
  expect(commercialImageSource(cityId)).toEqual({
    uri: 'https://example.supabase.co/functions/v1/commercial-images-v1/public/' + cityId,
  });
  expect(commercialImageSource('../storage/interno')).toBeUndefined();
});

const businessId = '00000000-0000-4000-8000-000000000002';
const locationId = '00000000-0000-4000-8000-000000000003';

test('mantém a localização demonstrativa selecionável sem permitir rota externa', async () => {
  const location = {
    id: locationId,
    name: 'Unidade',
    city_id: cityId,
    advertiser: { id: businessId, name: 'Empresa' },
    address: {
      street: 'Praça',
      number: null,
      complement: null,
      neighborhood: null,
      postal_code: null,
    },
    latitude: -20,
    longitude: -46,
    classifications: [],
    media: null,
  };
  response.mockResolvedValueOnce({
    status: 200,
    data: {
      city_id: cityId,
      meta: home.meta,
      page_info: { has_more: false, next_cursor: null },
      items: [
        { ...location, is_demo: true },
        { ...location, id: '00000000-0000-4000-8000-000000000004' },
      ],
    },
  });
  const { mapLocations } = await getRemoteMap({ p_city_id: cityId });
  expect(mapLocations[0]).toMatchObject({ id: locationId, demo: true });
  expect(canOpenDirections(mapLocations[0]!)).toBe(false);
  expect(canOpenDirections(mapLocations[1]!)).toBe(true);
});

test('exibe o contato demonstrativo sem destino e preserva a ação de um contato comum', async () => {
  const contact = {
    id: locationId,
    type: 'phone',
    value: '+55 35 3333-3333',
    label: null,
    location_id: null,
  };
  response.mockResolvedValueOnce({
    status: 200,
    data: {
      id: businessId,
      city_id: cityId,
      name: 'Empresa',
      description: '',
      slug: 'empresa',
      type: 'company',
      media: null,
      classifications: [],
      cities: [{ id: cityId, name: city.name, state: city.state, slug: city.slug }],
      locations: [],
      contacts: [{ ...contact, is_demo: true }, contact],
      meta: home.meta,
    },
  });
  const profile = await publicRpc('get_public_advertiser_v1', {
    p_city_id: cityId,
    p_advertiser_id: businessId,
  });
  const [demo, real] = projectContacts(businessId, profile!.contacts).map(resolveContact);
  expect(demo).toMatchObject({ demo: true, destination: undefined });
  expect(real).toMatchObject({ demo: false, destination: 'tel:+553533333333' });
});
