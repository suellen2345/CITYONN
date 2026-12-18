import { resolveContact } from './contact-destination';

const base = { businessId: 'demo', public: true };

it('produz apenas destinos validados para os tipos cadastrados', () => {
  expect(resolveContact({ ...base, kind: 'phone', value: '(35) 3333-3333' })?.destination).toBe(
    'tel:+553533333333',
  );
  expect(
    resolveContact({ ...base, kind: 'whatsapp', value: '+55 35 99999-9999' })?.destination,
  ).toBe('https://wa.me/5535999999999');
  expect(
    resolveContact({ ...base, kind: 'email', value: 'contato@dominio.com.br' })?.destination,
  ).toBe('mailto:contato@dominio.com.br');
  expect(
    resolveContact({ ...base, kind: 'social', value: 'https://social.com.br/perfil' })?.destination,
  ).toBe('https://social.com.br/perfil');
});

it('bloqueia canais privados, exemplos, esquemas e parâmetros injetados', () => {
  expect(
    resolveContact({ ...base, kind: 'phone', value: '+55 35 3333-3333', demo: true }),
  ).toMatchObject({ demo: true, destination: undefined });
  expect(
    resolveContact({ ...base, kind: 'website', value: 'https://negocio.example.invalid' }),
  ).toMatchObject({ demo: true, destination: undefined });
  expect(
    resolveContact({ ...base, kind: 'phone', value: '+55 35 3333-3333', public: false }),
  ).toBeUndefined();
  expect(
    resolveContact({ ...base, kind: 'website', value: 'javascript:alert(1)' }),
  ).toBeUndefined();
  expect(
    resolveContact({ ...base, kind: 'website', value: 'https://empresa.com.br@dominio.com.br' }),
  ).toBeUndefined();
  expect(
    resolveContact({ ...base, kind: 'email', value: 'a@dominio.com.br?bcc=b@dominio.com.br' }),
  ).toBeUndefined();
  expect(resolveContact({ ...base, kind: 'phone', value: '3533333333;ext=1' })).toBeUndefined();
});
