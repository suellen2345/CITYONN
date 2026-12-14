export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue>;

export type ApiRequestOptions = {
  method?: HttpMethod;
  query?: QueryParams;
  /** Corpo serializado como JSON. */
  body?: unknown;
  headers?: Record<string, string>;
  /** Permite cancelar a requisição (ex.: ao desmontar uma tela). */
  signal?: AbortSignal;
  /** Sobrescreve o timeout padrão (ms). */
  timeoutMs?: number;
};

export type ApiErrorKind =
  'config' | 'network' | 'timeout' | 'aborted' | 'http' | 'invalid-response';
