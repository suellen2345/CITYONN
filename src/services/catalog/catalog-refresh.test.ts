import { catalogRefreshInterval } from './catalog-refresh';

test('antecipa a próxima consulta na transição informada pelo servidor', () => {
  expect(
    catalogRefreshInterval(
      {
        meta: { server_time: '2026-12-23T15:00:00Z' },
        items: [{ starts_at: '2026-12-23T14:00:00Z', valid_until: '2026-12-23T15:00:08Z' }],
      },
      500_000,
      503_000,
    ),
  ).toBe(5000);
});

test('usa a atualização regular quando não há uma transição futura', () => {
  expect(
    catalogRefreshInterval(
      {
        meta: { server_time: '2026-12-23T15:00:00Z' },
        items: [{ valid_until: '2026-12-23T14:00:00Z' }],
      },
      500_000,
      503_000,
    ),
  ).toBe(30000);
});
