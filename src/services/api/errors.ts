import type { ApiErrorKind } from '@/types/api';

type ApiErrorInit = {
  kind: ApiErrorKind;
  message: string;
  status?: number;
  /** Corpo da resposta de erro (JSON ou texto), quando houver. O contrato é definido pelo back-end. */
  body?: unknown;
  cause?: unknown;
};

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly body?: unknown;

  constructor({ kind, message, status, body, cause }: ApiErrorInit) {
    super(message, { cause });
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.body = body;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
