import { commercialRpc } from './merchant-commercial';
import { kindLabels, type ContentKind } from './merchant-content';
import { loadModerationHistory, submitCorrection } from './merchant-moderation';

jest.mock('./merchant-commercial', () => ({
  ...jest.requireActual('./merchant-commercial'),
  commercialRpc: jest.fn(),
}));

const rpc = jest.mocked(commercialRpc);
const content = 'e18f20cd-6066-41b7-8f80-b6e287565ec8';
const advertiser = 'e18f20cd-6066-41b7-8f80-b6e287565ec9';

test.each(Object.keys(kindLabels) as ContentKind[])(
  'envia a versão para revisão de %s',
  async (kind) => {
    rpc.mockResolvedValueOnce(content);
    await expect(submitCorrection(advertiser, kind, content, ' Título ', ' Texto ')).resolves.toBe(
      content,
    );
    expect(rpc).toHaveBeenLastCalledWith('advertiser_submit_correction_v1', {
      advertiser_id: advertiser,
      kind,
      content_id: content,
      title: 'Título',
      correction_text: 'Texto',
    });
  },
);

test('distingue a retirada de produto da recusa e ordena pela data', async () => {
  const initial = '2026-12-24T10:00:00Z';
  const later = '2026-12-24T11:00:00Z';
  rpc.mockResolvedValueOnce([
    {
      id: content,
      created_at: later,
      review_pending: false,
      snapshot: { title: 'Ajuste', description: 'Correção' },
      decisions: [{ decision: 'blocked', created_at: later, reason: 'Corrija o título' }],
    },
    {
      id: advertiser,
      created_at: initial,
      review_pending: false,
      snapshot: { title: 'Original', description: 'Original' },
      decisions: [{ decision: 'blocked', created_at: initial, reason: 'Retirada' }],
    },
  ]);
  const [refused, removed] = await loadModerationHistory(advertiser, 'product_listing', content);
  expect(refused).toMatchObject({
    correction: true,
    text: 'Correção',
    decisions: [{ reason: 'Corrija o título' }],
  });
  expect(removed.correction).toBe(false);
});
