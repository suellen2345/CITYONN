import { copyCouponCode } from './coupon-code-copy';

it('confirma a cópia só quando o gravador confirma, sem usar o clipboard real', async () => {
  const writeText = jest.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error());
  await expect(copyCouponCode('TESTE', { writeText })).resolves.toBe(true);
  expect(writeText).toHaveBeenCalledWith('TESTE');
  await expect(copyCouponCode('TESTE', { writeText })).resolves.toBe(false);
  await expect(copyCouponCode('TESTE')).resolves.toBe(false);
});
