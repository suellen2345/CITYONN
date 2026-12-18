import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, Text } from 'react-native';

import { selectHomeContent } from '@/features/home/home-content';
import { createDemoRecords, PASSOS } from '@/services/catalog/catalog-fixtures';
import { projectCity } from '@/services/catalog/catalog-queries';
import { mockCatalog } from '@/services/catalog/mock-catalog';
import {
  resolveCoupon,
  resolveEvent,
  resolvePromotion,
} from '@/services/catalog/publication-details';

import { CatalogCityProvider, useCatalogCity } from './catalog-city';

const now = Date.parse('2026-01-10T12:00:00Z');
const at = (delta: number) => new Date(now + delta).toISOString();
const records = createDemoRecords(now);
const interval = { startsAt: at(-1000), endsAt: at(10_000) };
const timed = {
  ...records,
  listings: records.listings.map((item) =>
    item.id === 'rice-atacadao' ? { ...item, priceConfirmedAt: at(-30 * 86400000) } : item,
  ),
  promotions: records.promotions
    .filter(({ id }) => id === 'large-pizza')
    .map((item) => ({ ...item, ...interval })),
  coupons: records.coupons
    .filter(({ id }) => id === 'coupon-demo')
    .map((item) => ({ ...item, ...interval })),
  events: records.events
    .filter(({ id }) => id === 'dourada-fg')
    .map((item) => ({ ...item, ...interval })),
  features: records.features.map((item) => ({ ...item, ...interval })),
};

function Probe() {
  const { catalog, selectCity } = useCatalogCity();
  const label = [
    resolvePromotion(catalog, 'large-pizza') ? 'promoção ativa' : 'promoção indisponível',
    catalog.promotionalOffers.some(({ id }) => id === 'large-pizza')
      ? 'oferta listada'
      : 'oferta removida',
    catalog.listings.find(({ id }) => id === 'pizza')?.effectivePriceInCents,
    resolveCoupon(catalog, 'coupon-demo') ? 'cupom ativo' : 'cupom indisponível',
    resolveEvent(catalog, 'dourada-fg') ? 'evento ativo' : 'evento indisponível',
    catalog.listings.find(({ id }) => id === 'rice-atacadao')?.stale
      ? 'preço antigo'
      : 'preço atual',
    selectHomeContent(catalog).highlights.length,
  ].join(' | ');
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Carregar cenário"
        onPress={() => selectCity(PASSOS)}
      />
      <Text>{label}</Text>
    </>
  );
}

it('atualiza sete estados comerciais com o provider montado e relógio controlado', async () => {
  jest.useFakeTimers({ now });
  const source = jest
    .spyOn(mockCatalog, 'getCityCatalog')
    .mockImplementation(async (id) => projectCity(timed, id, Date.now()));
  try {
    const view = await render(
      <CatalogCityProvider>
        <Probe />
      </CatalogCityProvider>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Carregar cenário' }));
    expect(
      screen.getByText(
        'promoção ativa | oferta listada | 2290 | cupom ativo | evento ativo | preço atual | 1',
      ),
    ).toBeTruthy();
    await act(async () => {
      await jest.advanceTimersByTimeAsync(29_999);
    });
    expect(screen.getByText(/promoção ativa/)).toBeTruthy();
    await act(async () => {
      await jest.advanceTimersByTimeAsync(1);
    });
    expect(
      screen.getByText(
        'promoção indisponível | oferta removida | 4580 | cupom indisponível | evento indisponível | preço antigo | 0',
      ),
    ).toBeTruthy();
    await view.unmount();
  } finally {
    source.mockRestore();
    jest.useRealTimers();
  }
});

it('ignora seleção antiga quando duas cidades respondem fora de ordem', async () => {
  const second = { ...PASSOS, id: 'segunda', name: 'Cidade teste A' };
  const third = { ...PASSOS, id: 'terceira', name: 'Cidade teste B' };
  const data = { ...records, cities: [...records.cities, second, third] };
  let finish: () => void = () => {
    throw new Error('Seleção não iniciada');
  };
  const mock = jest.spyOn(mockCatalog, 'getCityCatalog').mockImplementation((id) => {
    const result = projectCity(data, id, now);
    return id === second.id
      ? new Promise((resolve) => {
          finish = () => resolve(result);
        })
      : Promise.resolve(result);
  });
  function Cities() {
    const { city, selectCity } = useCatalogCity();
    return (
      <>
        <Text>{city.name}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cidade A"
          onPress={() => {
            void selectCity(second);
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cidade B"
          onPress={() => {
            void selectCity(third);
          }}
        />
      </>
    );
  }
  try {
    await render(
      <CatalogCityProvider>
        <Cities />
      </CatalogCityProvider>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Cidade A' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Cidade B' }));
    await act(async () => {
      finish();
    });
    expect(screen.getByText(third.name)).toBeTruthy();
    expect(screen.queryByText(second.name)).toBeNull();
  } finally {
    mock.mockRestore();
  }
});
