import { createClient } from '@supabase/supabase-js';

import { commercialImageSource, publicRpc } from './public-api';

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
