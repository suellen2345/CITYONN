import { env } from '@/config';
import type { ApiRequestOptions, HttpMethod, QueryParams } from '@/types/api';

import { ApiError } from './errors';

export type ApiClientConfig = {
  /** Função (e não valor) para que a URL só seja exigida quando uma requisição for feita. */
  getBaseUrl: () => string | undefined;
  timeoutMs: number;
  defaultHeaders?: Record<string, string>;
  fetchImpl?: typeof fetch;
};

type BodylessOptions = Omit<ApiRequestOptions, 'method' | 'body'>;
type BodyOptions = Omit<ApiRequestOptions, 'method'>;

function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const url = `${baseUrl}/${path.replace(/^\/+/, '')}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null) params.append(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function messageFromBody(body: unknown, fallback: string): string {
  if (body && typeof body === 'object' && 'message' in body) {
    const { message } = body as { message: unknown };
    if (typeof message === 'string' && message) return message;
  }
  return fallback;
}

export function createApiClient(config: ApiClientConfig) {
  const doFetch = config.fetchImpl ?? fetch;

  async function request<T>(
    path: string,
    options: ApiRequestOptions = {},
    readSuccess?: (response: Response) => Promise<T>,
  ): Promise<T> {
    const baseUrl = config.getBaseUrl();
    if (!baseUrl) {
      throw new ApiError({
        kind: 'config',
        message: 'EXPO_PUBLIC_API_URL não está configurada. Veja o .env.example.',
      });
    }

    const { method = 'GET', query, body, headers, signal, timeoutMs = config.timeoutMs } = options;

    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    const onExternalAbort = () => controller.abort();
    if (signal?.aborted) controller.abort();
    else signal?.addEventListener('abort', onExternalAbort);

    try {
      const hasBody = body !== undefined;
      let response: Response;
      try {
        response = await doFetch(buildUrl(baseUrl, path, query), {
          method,
          headers: {
            Accept: 'application/json',
            ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
            ...config.defaultHeaders,
            ...headers,
          },
          body: hasBody ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });
      } catch (cause) {
        if (timedOut) {
          throw new ApiError({
            kind: 'timeout',
            message: 'A requisição excedeu o tempo limite.',
            cause,
          });
        }
        if (controller.signal.aborted) {
          throw new ApiError({ kind: 'aborted', message: 'A requisição foi cancelada.', cause });
        }
        throw new ApiError({ kind: 'network', message: 'Falha de rede ao acessar a API.', cause });
      }

      if (response.ok && readSuccess) return await readSuccess(response);
      const parsed = await readBody(response);

      if (!response.ok) {
        throw new ApiError({
          kind: 'http',
          status: response.status,
          body: parsed,
          message: messageFromBody(parsed, `Erro HTTP ${response.status}`),
        });
      }
      return parsed as T;
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onExternalAbort);
    }
  }

  const withMethod =
    (method: HttpMethod) =>
    <T>(path: string, options?: BodyOptions) =>
      request<T>(path, { ...options, method });

  return {
    request,
    get: <T>(path: string, options?: BodylessOptions) =>
      request<T>(path, { ...options, method: 'GET' }),
    getBlob: (path: string, options?: BodylessOptions) =>
      request(path, { ...options, method: 'GET' }, (response) => response.blob()),
    post: withMethod('POST'),
    put: withMethod('PUT'),
    patch: withMethod('PATCH'),
    delete: <T>(path: string, options?: BodylessOptions) =>
      request<T>(path, { ...options, method: 'DELETE' }),
  };
}

/** Instância padrão, configurada pelo ambiente. Use nos serviços de cada feature. */
export const apiClient = createApiClient({
  getBaseUrl: () => env.apiUrl,
  timeoutMs: env.apiTimeoutMs,
});
