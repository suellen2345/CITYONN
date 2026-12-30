import { catalogEnv, env } from '@/config/env';
import { createApiClient } from '@/services/api';
import { ApiError } from '@/services/api/errors';

import { merchantClient } from './merchant-auth';

export const merchantTypes = {
  company: 'Empresa',
  autonomous: 'Profissional autônomo',
  organizer: 'Organizador de eventos',
} as const;
export type MerchantType = keyof typeof merchantTypes;
export const commercialStatuses = {
  draft: 'Rascunho',
  in_review: 'Em análise',
  rejected: 'Correção solicitada ou cadastro indeferido',
  approved: 'Aprovado',
  suspended: 'Suspenso',
} as const;
export const contactTypes = {
  phone: 'Telefone',
  whatsapp: 'WhatsApp',
  email: 'E-mail',
  website: 'Site',
  social: 'Rede social',
} as const;

export function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function uuid(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}
export function nullableText(value: unknown) {
  if (value === null || typeof value === 'string') return value;
  throw Error('Resposta comercial inválida.');
}
export function requiredText(value: unknown) {
  if (typeof value === 'string') return value;
  throw Error('Resposta comercial inválida.');
}
export function flag(value: unknown) {
  if (typeof value === 'boolean') return value;
  throw Error('Resposta comercial inválida.');
}
function coordinate(value: unknown) {
  if (value === null || (typeof value === 'number' && Number.isFinite(value))) return value;
  throw Error('Resposta comercial inválida.');
}
export function id(value: unknown) {
  if (uuid(value)) return value;
  throw Error('Resposta comercial inválida.');
}
export function choice<T extends string>(value: unknown, choices: readonly T[]): T {
  const match = choices.find((item) => item === value);
  if (match) return match;
  throw Error('Resposta comercial inválida.');
}
export function rows<T>(value: unknown, parse: (row: Record<string, unknown>) => T) {
  if (!Array.isArray(value)) throw Error('Resposta comercial inválida.');
  return value.map((row: unknown) => {
    if (!object(row)) throw Error('Resposta comercial inválida.');
    return parse(row);
  });
}
function masked(value: unknown) {
  if (value === null || (typeof value === 'string' && /^\*{9}(?:\*{3})?\d{2}$/.test(value))) {
    return value;
  }
  throw Error('Resposta documental inválida.');
}

export function parseDashboard(value: unknown, advertiser: string) {
  if (
    !object(value) ||
    !object(value.profile) ||
    value.profile.id !== advertiser ||
    !Array.isArray(value.city_ids)
  ) {
    throw Error('Resposta comercial inválida.');
  }
  const profile = value.profile;
  return {
    profile: {
      id: advertiser,
      type: choice(profile.type, ['company', 'autonomous', 'organizer']),
      display_name: requiredText(profile.display_name),
      description: requiredText(profile.description),
      status: choice(profile.approval_status, [
        'draft',
        'in_review',
        'approved',
        'rejected',
        'suspended',
      ]),
      document_masked: masked(profile.document_masked),
      verification_status:
        profile.verification_status === null
          ? null
          : choice(profile.verification_status, ['pending', 'verified', 'rejected']),
      logo_media_id: profile.logo_media_id === null ? null : id(profile.logo_media_id),
      cover_media_id: profile.cover_media_id === null ? null : id(profile.cover_media_id),
    },
    cities: value.city_ids.map(id),
    classifications: rows(value.classifications, (row) => ({
      category_id: id(row.category_id),
      subcategory_id: row.subcategory_id === null ? null : id(row.subcategory_id),
    })),
    locations: rows(value.locations, (row) => ({
      id: id(row.id),
      city_id: id(row.city_id),
      display_name: requiredText(row.display_name),
      is_active: flag(row.is_active),
      is_address_public: flag(row.is_address_public),
      location_confirmed_at: nullableText(row.location_confirmed_at),
      street: nullableText(row.street),
      street_number: nullableText(row.street_number),
      complement: nullableText(row.complement),
      neighborhood: nullableText(row.neighborhood),
      postal_code: nullableText(row.postal_code),
      latitude: coordinate(row.latitude),
      longitude: coordinate(row.longitude),
    })),
    contacts: rows(value.contacts, (row) => ({
      id: id(row.id),
      location_id: row.location_id === null ? null : id(row.location_id),
      contact_type: choice(row.contact_type, ['phone', 'whatsapp', 'email', 'website', 'social']),
      contact_value: requiredText(row.contact_value),
      label: nullableText(row.label),
      is_active: flag(row.is_active),
      is_public: flag(row.is_public),
    })),
  };
}
export type Dashboard = ReturnType<typeof parseDashboard>;

type CommercialRpc =
  | 'advertiser_create_v1'
  | 'advertiser_dashboard_v1'
  | 'advertiser_content_center_v1'
  | 'advertiser_content_v1'
  | 'advertiser_promotion_targets_v1'
  | 'advertiser_save_content_v1'
  | 'advertiser_edit_listing_v1'
  | 'advertiser_publication_state_v1'
  | 'advertiser_confirm_price_v1'
  | 'advertiser_catalog_v1'
  | 'advertiser_request_catalog_link_v1'
  | 'advertiser_history_v1'
  | 'advertiser_submit_correction_v1'
  | 'advertiser_update_profile_v1'
  | 'advertiser_prepare_registration_v1'
  | 'advertiser_remove_registration_scope_v1'
  | 'advertiser_save_location_v1'
  | 'advertiser_save_contact_v1'
  | 'advertiser_submit_review_v1'
  | 'advertiser_request_profile_change_v1';

export async function commercialRpc(
  name: CommercialRpc,
  args: Record<string, unknown>,
): Promise<unknown> {
  if (!merchantClient) throw Error('Serviço indisponível.');
  const { data, error } = await merchantClient.schema('api').rpc(name, args);
  if (error) {
    if (error.code === '42501') throw Error('Esta ação não está disponível neste cadastro.');
    if (error.code === '40001') throw Error('O conteúdo mudou. Recarregue antes de salvar.');
    if (error.code === '23P01')
      throw Error(
        'Este anúncio já tem uma promoção nesse período. Escolha datas que não coincidam.',
      );
    if (error.message === 'PROMOTION_PRICE_CONFLICT')
      throw Error(
        'Este anúncio tem uma promoção ativa ou agendada. Revise ou encerre a promoção antes de alterar o preço.',
      );
    if (error.message === 'INVALID_STATE_TRANSITION')
      throw Error('Esta ação não está disponível na situação atual do conteúdo.');
    if (error.message === 'PUBLICATION_REQUIREMENTS_NOT_MET')
      throw Error('Confira a cidade, a classificação, a unidade e o contato comercial público.');
    if (error.code === '23503')
      throw Error('A cidade tem uma unidade ou conteúdo vinculado e não pode ser removida.');
    if (error.code === '23505') throw Error('Já existe um cadastro ou pedido com esses dados.');
    if (['22023', '23514', '22P02'].includes(error.code))
      throw Error('Confira os dados e a situação do cadastro.');
    throw Error('Não foi possível concluir a operação. Tente novamente.');
  }
  return data;
}

export async function loadDashboard(advertiser: string) {
  return parseDashboard(
    await commercialRpc('advertiser_dashboard_v1', { advertiser_id: advertiser }),
    advertiser,
  );
}

export async function loadProfileChanges(advertiser: string) {
  let cursor: string | undefined;
  const changes = [];
  do {
    const page = rows(
      await commercialRpc('advertiser_history_v1', {
        advertiser_id: advertiser,
        history_kind: 'profile_change',
        after_id: cursor,
        page_size: 100,
      }),
      (row) => ({
        id: id(row.id),
        name: nullableText(row.proposed_display_name),
        document: masked(row.document_masked),
        status: choice(row.status, ['pending', 'approved', 'rejected', 'withdrawn']),
        created: requiredText(row.created_at),
      }),
    );
    const next = page.length === 100 ? page.at(-1)?.id : undefined;
    if (cursor && next && next <= cursor) throw Error('Histórico comercial inválido.');
    changes.push(...page);
    cursor = next;
  } while (cursor);
  return changes.sort((first, second) => second.created.localeCompare(first.created));
}

const edge = createApiClient({
  getBaseUrl: () => catalogEnv.url,
  timeoutMs: env.apiTimeoutMs,
});

export async function storeDocument(
  token: string,
  payload: {
    advertiser_id: string;
    document_type: 'cpf' | 'cnpj';
    document: string;
    legal_name?: string;
    proposed_type?: MerchantType;
  },
) {
  if (!catalogEnv.key) throw Error('Serviço documental indisponível.');
  try {
    const result = await edge.post<unknown>('functions/v1/advertiser-documents-v1', {
      headers: { apikey: catalogEnv.key, Authorization: 'Bearer ' + token },
      body: payload,
    });
    if (
      !object(result) ||
      !masked(result.document_masked) ||
      (result.request_id !== null && !uuid(result.request_id))
    ) {
      throw Error('Resposta documental inválida.');
    }
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 422) throw Error('Confira o CPF ou CNPJ e os campos de identificação.');
      if (error.status === 409)
        throw Error('Já existe uma solicitação ou cadastro com esses dados.');
      if (error.status === 401 || error.status === 403)
        throw Error('O cadastro não permite enviar este documento.');
    }
    throw Error('Serviço documental indisponível. Tente novamente.');
  }
}

export async function privateImage(token: string, media: string, signal: AbortSignal) {
  if (!catalogEnv.key || !uuid(media)) throw Error('Imagem indisponível.');
  const blob = await edge.getBlob('functions/v1/commercial-images-v1/private/' + media, {
    headers: { apikey: catalogEnv.key, Authorization: 'Bearer ' + token },
    signal,
  });
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(blob.type))
    throw Error('Imagem inválida.');
  return blob;
}

export async function changeImage(
  advertiser: string,
  kind: 'logo' | 'cover' | 'product_listing' | 'service_listing' | 'promotion' | 'coupon' | 'event',
  previous: string | null,
  body?: ArrayBuffer,
  target = advertiser,
) {
  if (!merchantClient) throw Error('Serviço de imagens indisponível.');
  const { error } = await merchantClient.functions.invoke(
    ['commercial-images-v1', 'advertisers', advertiser, kind, target].join('/'),
    {
      method: body ? 'PUT' : 'DELETE',
      headers: {
        'If-Match': '"' + (previous ?? 'none') + '"',
        'Content-Type': 'application/octet-stream',
      },
      body,
    },
  );
  if (error)
    throw Error(
      'Não foi possível atualizar a imagem. Confira o formato e o limite de tamanho ou atualize o perfil.',
    );
}

export function commercialSlug(name: string, suffix: string) {
  const prefix = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 45)
    .replace(/^-|-$/g, '');
  return (prefix || 'anunciante') + '-' + suffix;
}
