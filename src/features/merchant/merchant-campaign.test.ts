import { formatCampaignTime, parseCampaignTime } from './merchant-campaign';

it('converte a hora de Passos para UTC e volta sem usar o fuso do dispositivo', () => {
  const timezone = 'America/Sao_Paulo';
  expect(parseCampaignTime('25/12/2026 20:30', timezone)).toBe('2026-12-25T23:30:00.000Z');
  expect(formatCampaignTime('2026-12-26T03:00:00Z', timezone)).toBe('26/12/2026 00:00');
});

it('rejeita datas inexistentes e horários com transição ambígua', () => {
  const timezone = 'America/New_York';
  expect(() => parseCampaignTime('31/02/2026 10:00', timezone)).toThrow();
  expect(() => parseCampaignTime('08/03/2026 02:30', timezone)).toThrow();
  expect(() => parseCampaignTime('01/11/2026 01:30', timezone)).toThrow();
});

it('preserva o instante salvo quando o horário exibido permanece igual', () => {
  expect(parseCampaignTime('01/11/2026 01:30', 'America/New_York', '2026-11-01T06:30:45Z')).toBe(
    '2026-11-01T06:30:45.000Z',
  );
});
