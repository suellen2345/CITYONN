import { formatEditablePrice, parseContentPage, parsePrice } from './merchant-content';

test('preço comercial converte reais em centavos sem arredondar casas excedentes', () => {
  expect(parsePrice('12,09')).toBe(1209);
  expect(parsePrice('7.5')).toBe(750);
  expect(parsePrice('1.234,56')).toBe(123456);
  expect(formatEditablePrice(750)).toBe('7,50');
  for (const input of ['0', '-4', '1,234', '1e3', '9007199254740992']) {
    expect(() => parsePrice(input)).toThrow();
  }
});

test('central valida situação, atenção e cursor antes de renderizar a página', () => {
  const row = {
    id: 'e18f20cd-6066-41b7-8f80-b6e287565ec8',
    kind: 'product_listing',
    title: 'Produto sintético',
    publication_status: 'paused',
    moderation_status: 'clear',
    situation: 'paused',
    updated_at: '2026-12-24T10:00:00Z',
    ends_at: null,
    attention: ['price'],
  };
  expect(parseContentPage({ has_more: true, items: [row] }).items[0].attention).toEqual(['price']);
  expect(() =>
    parseContentPage({ has_more: true, items: [{ ...row, situation: 'unknown' }] }),
  ).toThrow();
  expect(() => parseContentPage({ has_more: true, items: [{ ...row, id: 'invalid' }] })).toThrow();
});
