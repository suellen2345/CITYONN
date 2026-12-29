import { createClient } from '@supabase/supabase-js';

import { categoryIconName } from '@/components/app-icon';
import { productMedia } from '@/features/products/product-card';
import { resolveContact } from '@/utils/contact-destination';
import { canOpenDirections, cityViewport } from '@/utils/geography';

import { commercialImageSource, publicRpc } from './public-api';
import { getRemoteMap, listRemoteCities, projectRemoteHome } from './remote-catalog';
import { projectContacts, projectIdentity } from './remote-projections';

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

test('aplica a região comercial de Passos também no catálogo remoto', async () => {
  response.mockResolvedValueOnce({
    status: 200,
    data: {
      items: [{ ...city, slug: 'passos', name: 'Passos' }],
      page_info: { has_more: false, next_cursor: null },
      meta: home.meta,
    },
  });
  const [passos] = await listRemoteCities();
  const inside = { latitude: -20.72, longitude: -46.61 };
  expect(cityViewport(passos!, inside)).toMatchObject({ origin: inside, outside: false });
  expect(cityViewport(passos!, { latitude: -22, longitude: -46 })).toMatchObject({
    origin: undefined,
    outside: true,
  });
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

test('preserva a iconografia das doze categorias com UUID remoto', () => {
  const icons = [
    ['cart', 'basket'],
    ['store', 'store'],
    ['tools', 'briefcase'],
    ['medical', 'pill'],
    ['food', 'utensils'],
    ['paw', 'paw'],
    ['hammer', 'hammer'],
    ['shirt', 'shirt'],
    ['device', 'monitor'],
    ['chair', 'armchair'],
    ['beauty', 'sparkles'],
    ['calendar', 'ticket'],
  ] as const;
  const { categories } = projectRemoteHome({
    ...home,
    categories: icons.map(([key], index) => ({
      id: '00000000-0000-4000-8000-' + String(index + 100).padStart(12, '0'),
      name: key,
      slug: key,
      icon_key: key,
      presentation_model: 'commerce',
      display_order: index,
    })),
  });
  expect(categories.map(({ id, iconKey }) => categoryIconName(iconKey ?? id))).toEqual(
    icons.map(([, icon]) => icon),
  );
  expect(categoryIconName('supermarkets')).toBe('basket');
  expect(categoryIconName('constructor')).toBe('store');
});

test('usa a imagem pública na comparação e mantém o fallback visual quando a mídia está ausente', async () => {
  const path = '/functions/v1/commercial-images-v1/public/' + locationId;
  response.mockResolvedValueOnce({
    status: 200,
    data: {
      city_id: cityId,
      meta: home.meta,
      page_info: { has_more: false, next_cursor: null },
      items: [
        {
          id: businessId,
          name: 'Leite integral 1 L',
          brand: 'Marca',
          model: null,
          variant: null,
          quantity: 1,
          unit: 'L',
          gtin: null,
          media: { id: locationId, content_type: 'image/jpeg', path },
          establishment_count: 4,
          minimum_cents: 499,
          maximum_cents: 649,
          potential_savings_cents: 150,
        },
      ],
    },
  });
  const result = await publicRpc('list_comparable_products_v1', { p_city_id: cityId });
  const item = result!.items[0]!;
  const entry = {
    kind: 'catalogo' as const,
    id: item.id,
    product: projectIdentity(item),
    listings: [],
    quotes: [],
  };
  expect(productMedia(entry)).toEqual({ uri: 'https://example.supabase.co' + path });
  expect(
    productMedia({ ...entry, id: 'rice-5kg', product: projectIdentity({ ...item, media: null }) }),
  ).toBeUndefined();
});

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

test.each([
  { segments: [], valid: true },
  { segments: ['services', 'coupons'], valid: true },
  { segments: ['businesses'], valid: false },
  { segments: ['products', 'products'], valid: false },
])('valida a disponibilidade pública $segments', async ({ segments, valid }) => {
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
      contacts: [],
      available_segments: segments,
      meta: home.meta,
    },
  });
  const profile = publicRpc('get_public_advertiser_v1', {
    p_city_id: cityId,
    p_advertiser_id: businessId,
    p_include_segments: true,
  });
  if (valid) {
    await expect(profile).resolves.toMatchObject({ available_segments: segments });
  } else {
    await expect(profile).rejects.toMatchObject({ kind: 'invalid-response' });
  }
});
