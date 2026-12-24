import { commercialSlug, parseDashboard } from './merchant-commercial';

const advertiser = 'e18f20cd-6066-41b7-8f80-b6e287565ec8';
const draft = {
  profile: {
    id: advertiser,
    type: 'autonomous',
    display_name: 'Perfil sintético',
    description: '',
    approval_status: 'draft',
    document_masked: '*********12',
    verification_status: 'pending',
    logo_media_id: null,
    cover_media_id: null,
  },
  city_ids: [],
  classifications: [],
  locations: [],
  contacts: [],
};

test('projeção privada mantém o documento mascarado no contexto selecionado', () => {
  expect(parseDashboard(draft, advertiser).profile.document_masked).toBe('*********12');
  expect(() => parseDashboard(draft, 'ad-contexto-diferente')).toThrow();
  expect(() =>
    parseDashboard(
      { ...draft, profile: { ...draft.profile, document_masked: '12345678912' } },
      advertiser,
    ),
  ).toThrow();
});

test('slug deriva do nome comercial e aceita nomes sem prefixo ASCII', () => {
  expect(commercialSlug(' Ação & Comércio ', 'abc123')).toBe('acao-comercio-abc123');
  expect(commercialSlug('東京', 'abc123')).toBe('anunciante-abc123');
});
