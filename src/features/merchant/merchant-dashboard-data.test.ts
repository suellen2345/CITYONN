import { summarizeMerchantContent } from './merchant-dashboard-data';
import type { ContentRow } from './merchant-content';

function publication(fields: Partial<ContentRow>): ContentRow {
  return {
    id: 'synthetic',
    kind: 'promotion',
    title: 'Oferta de teste',
    status: 'published',
    moderation: 'clear',
    situation: 'published',
    updatedAt: '2026-12-30T12:00:00Z',
    endsAt: null,
    attention: [],
    ...fields,
  };
}

test('conta somente pendências acionáveis e separa rascunhos de campanhas encerradas', () => {
  expect(
    summarizeMerchantContent([
      publication({ attention: ['expiring'] }),
      publication({ attention: ['expiring'], situation: 'expired' }),
      publication({ kind: 'product_listing', attention: ['price'] }),
      publication({ situation: 'draft', status: 'draft' }),
      publication({ moderation: 'blocked', situation: 'moderated' }),
      publication({ moderation: 'in_review', situation: 'moderated' }),
      publication({ moderation: 'blocked', situation: 'archived', status: 'archived' }),
    ]),
  ).toEqual({ drafts: 1, corrections: 1, stalePrices: 1, expiring: 1 });
});
