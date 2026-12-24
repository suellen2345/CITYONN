import { parseAuthority } from './merchant-authority';

const userId = '12345678-1234-1234-1234-123456789abc';
const advertiserId = '87654321-1234-1234-1234-123456789abc';

function response(advertisers: unknown[], user_id = userId) {
  return [{ user_id, has_profile: true, advertisers, admin_role: null }];
}

test('distingue conta sem cadastro dos cinco estados comerciais', () => {
  expect(parseAuthority(response([]), userId).merchants).toEqual([]);
  for (const status of ['draft', 'in_review', 'approved', 'rejected', 'suspended']) {
    const link = { advertiser_id: advertiserId, role: 'owner', approval_status: status };
    expect(parseAuthority(response([link]), userId).merchants).toEqual([
      { id: advertiserId, status },
    ]);
  }
});

test('recusa identidade divergente e vínculos ou estados fora do contrato', () => {
  expect(() => parseAuthority(response([], advertiserId), userId)).toThrow();
  expect(() =>
    parseAuthority(
      response([{ advertiser_id: advertiserId, role: 'viewer', approval_status: 'approved' }]),
      userId,
    ),
  ).toThrow();
  expect(() =>
    parseAuthority(
      response([{ advertiser_id: advertiserId, role: 'owner', approval_status: 'unknown' }]),
      userId,
    ),
  ).toThrow();
});
