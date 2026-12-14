import { createApiClient } from './client';
import { ApiError } from './errors';

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
}

function makeClient(fetchImpl: typeof fetch, baseUrl: string | null = 'https://api.test') {
  return createApiClient({ getBaseUrl: () => baseUrl ?? undefined, timeoutMs: 50, fetchImpl });
}

describe('createApiClient', () => {
  it('monta URL, query e corpo JSON', async () => {
    const fetchMock = jest.fn().mockResolvedValue(jsonResponse({ ok: true }));
    const client = makeClient(fetchMock);

    const result = await client.post<{ ok: boolean }>('/items', {
      query: { page: 2, q: undefined, active: true },
      body: { name: 'a' },
    });

    expect(result).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.test/items?page=2&active=true');
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"name":"a"}');
    expect(init.headers['Content-Type']).toBe('application/json');
  });

  it('retorna undefined para respostas vazias (204)', async () => {
    const client = makeClient(jest.fn().mockResolvedValue(new Response(null, { status: 204 })));
    await expect(client.delete('/items/1')).resolves.toBeUndefined();
  });

  it('converte respostas não-2xx em ApiError http', async () => {
    const client = makeClient(
      jest.fn().mockResolvedValue(jsonResponse({ message: 'Inválido' }, { status: 422 })),
    );
    await expect(client.get('/x')).rejects.toMatchObject({
      kind: 'http',
      status: 422,
      message: 'Inválido',
      body: { message: 'Inválido' },
    });
  });

  it('converte falhas de rede em ApiError network', async () => {
    const client = makeClient(jest.fn().mockRejectedValue(new TypeError('Network request failed')));
    await expect(client.get('/x')).rejects.toMatchObject({ kind: 'network' });
  });

  it('aplica timeout', async () => {
    const hanging = jest.fn(
      (_url: unknown, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('abort')));
        }),
    );
    const client = makeClient(hanging as unknown as typeof fetch);
    await expect(client.get('/x')).rejects.toMatchObject({ kind: 'timeout' });
  });

  it('respeita cancelamento externo', async () => {
    const hanging = jest.fn(
      (_url: unknown, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('abort')));
        }),
    );
    const client = makeClient(hanging as unknown as typeof fetch);
    const controller = new AbortController();
    const promise = client.get('/x', { signal: controller.signal });
    controller.abort();
    await expect(promise).rejects.toMatchObject({ kind: 'aborted' });
  });

  it('falha com erro de configuração quando a URL da API não existe', async () => {
    const client = makeClient(jest.fn(), null);
    const error = await client.get('/x').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ kind: 'config' });
  });
});
