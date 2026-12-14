import { createEnv, DEFAULT_API_TIMEOUT_MS, EnvConfigError } from './env';

describe('createEnv', () => {
  it('usa padrões quando nada é informado', () => {
    expect(createEnv({}, true)).toEqual({
      appEnv: 'development',
      apiUrl: undefined,
      apiTimeoutMs: DEFAULT_API_TIMEOUT_MS,
    });
    expect(createEnv({}, false).appEnv).toBe('production');
  });

  it('normaliza a URL removendo a barra final', () => {
    expect(createEnv({ apiUrl: ' https://api.exemplo.com/v1/ ' }, true).apiUrl).toBe(
      'https://api.exemplo.com/v1',
    );
  });

  it('rejeita valores inválidos', () => {
    expect(() => createEnv({ apiUrl: 'api.exemplo.com' }, true)).toThrow(EnvConfigError);
    expect(() => createEnv({ apiUrl: 'ftp://x.com' }, true)).toThrow(EnvConfigError);
    expect(() => createEnv({ apiTimeoutMs: '-1' }, true)).toThrow(EnvConfigError);
    expect(() => createEnv({ appEnv: 'staging' }, true)).toThrow(EnvConfigError);
  });
});
