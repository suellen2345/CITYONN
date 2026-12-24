import {
  choice,
  commercialRpc,
  flag,
  id,
  nullableText,
  object,
  requiredText,
  rows,
} from './merchant-commercial';
import type { ContentKind } from './merchant-content';

export const historyLabels = {
  moderation: 'Moderação e revisões',
  publication: 'Publicação e catálogo',
  price: 'Preços',
} as const;

export type HistoryKind = keyof typeof historyLabels;

const actionLabels = {
  publish: 'Publicação',
  end: 'Encerramento',
  archive: 'Arquivamento',
  catalog_link_request: 'Vínculo solicitado',
  catalog_link_confirm: 'Vínculo confirmado',
  catalog_link_reject: 'Vínculo recusado',
  catalog_link_clear: 'Vínculo removido',
  set: 'Preço inicial',
  change: 'Alteração de preço',
  confirm: 'Confirmação de preço',
} as const;

export function parseModerationHistory(value: unknown) {
  return rows(value, (row) => {
    if (!object(row.snapshot)) throw Error('Histórico comercial inválido.');
    return {
      id: id(row.id),
      date: requiredText(row.created_at),
      pending: flag(row.review_pending),
      title: requiredText(row.snapshot.title),
      text: nullableText(row.snapshot.text ?? row.snapshot.description ?? null),
      decisions: rows(row.decisions, (decision) => ({
        state: choice(decision.decision, ['blocked', 'in_review', 'clear'] as const),
        reason: requiredText(decision.reason),
        date: requiredText(decision.created_at),
      })),
    };
  });
}

export async function loadModerationHistory(
  advertiser: string,
  kind: ContentKind,
  content: string,
) {
  const revisions = [];
  let after: string | undefined;
  do {
    const page = parseModerationHistory(
      await commercialRpc('advertiser_history_v1', {
        advertiser_id: advertiser,
        kind,
        content_id: content,
        history_kind: 'moderation',
        after_id: after,
      }),
    );
    revisions.push(...page);
    const last = page.at(-1)?.id;
    if (after && last && last <= after) throw Error('Cursor comercial inválido.');
    after = page.length === 25 ? last : undefined;
  } while (after);
  revisions.sort((a, b) => a.date.localeCompare(b.date));
  let blocked = false;
  return revisions
    .map((revision) => {
      // Produtos usam a mesma projeção para a retirada e para a correção.
      const correction = revision.pending || (blocked && revision.text !== null);
      const last = revision.decisions.at(-1);
      if (last) blocked = last.state === 'blocked';
      return { ...revision, correction };
    })
    .reverse();
}

export async function loadActivityHistory(
  advertiser: string,
  kind: ContentKind,
  content: string,
  history: Exclude<HistoryKind, 'moderation'>,
  after?: string,
) {
  return rows(
    await commercialRpc('advertiser_history_v1', {
      advertiser_id: advertiser,
      kind,
      content_id: content,
      history_kind: history,
      after_id: after,
    }),
    (row) => {
      const action = requiredText(row.action);
      if (!Object.hasOwn(actionLabels, action)) throw Error('Histórico comercial inválido.');
      const format = (value: unknown) => {
        if (value === null) return 'Sem preço';
        if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0)
          throw Error('Histórico comercial inválido.');
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
          value / 100,
        );
      };
      return {
        id: id(row.id),
        date: requiredText(row.created_at),
        label: actionLabels[action as keyof typeof actionLabels],
        detail:
          history === 'price'
            ? format(row.previous_price_cents) + ' → ' + format(row.new_price_cents)
            : null,
      };
    },
  );
}

export async function submitCorrection(
  advertiser: string,
  kind: ContentKind,
  content: string,
  title: string,
  correction: string,
) {
  if (!title.trim()) throw Error('Informe o título da versão corrigida.');
  return id(
    await commercialRpc('advertiser_submit_correction_v1', {
      advertiser_id: advertiser,
      kind,
      content_id: content,
      title: title.trim(),
      correction_text: correction.trim(),
    }),
  );
}
