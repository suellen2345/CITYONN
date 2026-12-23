/**
 * Configuração centralizada de ambiente.
 *
 * Apenas variáveis com prefixo EXPO_PUBLIC_ chegam ao app, e elas são embutidas no bundle:
 * NUNCA coloque segredos aqui. O acesso a process.env.EXPO_PUBLIC_* precisa ser estático
 * (nome literal) para o Expo conseguir substituir o valor em build time.
 */

export type AppEnvironment = 'development' | 'production';

export type Env = {
  appEnv: AppEnvironment;
  /** URL base da API, sem barra final. `undefined` quando não configurada. */
  apiUrl: string | undefined;
  apiTimeoutMs: number;
};

export type RawEnv = {
  appEnv?: string;
  apiUrl?: string;
  apiTimeoutMs?: string;
};

export const DEFAULT_API_TIMEOUT_MS = 15_000;

export class EnvConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EnvConfigError';
  }
}

function parseAppEnv(value: string | undefined, isDev: boolean): AppEnvironment {
  if (!value) return isDev ? 'development' : 'production';
  if (value === 'development' || value === 'production') return value;
  throw new EnvConfigError(
    `EXPO_PUBLIC_APP_ENV inválida: "${value}". Use "development" ou "production".`,
  );
}

function parseApiUrl(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('protocolo');
  } catch {
    throw new EnvConfigError(
      `EXPO_PUBLIC_API_URL inválida: "${trimmed}". Informe uma URL http(s) completa.`,
    );
  }
  return trimmed.replace(/\/+$/, '');
}

function parseTimeout(value: string | undefined): number {
  if (!value?.trim()) return DEFAULT_API_TIMEOUT_MS;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new EnvConfigError(
      `EXPO_PUBLIC_API_TIMEOUT_MS inválida: "${value}". Informe um inteiro positivo (ms).`,
    );
  }
  return parsed;
}

export function createEnv(raw: RawEnv, isDev: boolean): Env {
  return {
    appEnv: parseAppEnv(raw.appEnv, isDev),
    apiUrl: parseApiUrl(raw.apiUrl),
    apiTimeoutMs: parseTimeout(raw.apiTimeoutMs),
  };
}

export const env: Env = createEnv(
  {
    appEnv: process.env.EXPO_PUBLIC_APP_ENV,
    apiUrl: process.env.EXPO_PUBLIC_API_URL,
    apiTimeoutMs: process.env.EXPO_PUBLIC_API_TIMEOUT_MS,
  },
  __DEV__,
);

const webMapId = process.env.EXPO_PUBLIC_GOOGLE_MAPS_WEB_MAP_ID?.trim() || undefined;

export const webMaps = {
  key:
    !__DEV__ && webMapId === 'DEMO_MAP_ID'
      ? undefined
      : process.env.EXPO_PUBLIC_GOOGLE_MAPS_WEB_API_KEY?.trim() || undefined,
  mapId: __DEV__ ? (webMapId ?? 'DEMO_MAP_ID') : webMapId === 'DEMO_MAP_ID' ? undefined : webMapId,
};

const developmentOrigin = 'https://cmrspcvahpcfsbnarrsj.supabase.co';

export function parseCatalogEnv(source?: string, url?: string, publicKey?: string, isTest = false) {
  const normalizedUrl = url?.trim().replace(/\/$/, '');
  const key = publicKey?.trim();
  return {
    mode: source === 'mock' || isTest ? ('mock' as const) : ('remote' as const),
    url:
      normalizedUrl === developmentOrigin || normalizedUrl === developmentOrigin + '/rest/v1'
        ? developmentOrigin
        : undefined,
    key: key && /^sb_publishable_[A-Za-z0-9_-]+$/.test(key) ? key : undefined,
  };
}

export const catalogEnv = parseCatalogEnv(
  process.env.EXPO_PUBLIC_CATALOG_SOURCE,
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  process.env.NODE_ENV === 'test',
);
