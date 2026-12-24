import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';

import type { Merchant } from './merchant-authority';
import { QueryError, useContentCache } from './merchant-content-screen';
import type { ContentKind } from './merchant-content';
import { historyLabels, loadActivityHistory, loadModerationHistory } from './merchant-moderation';

const decisions = {
  blocked: 'Retirada por moderação',
  in_review: 'Correção em revisão',
  clear: 'Correção aprovada',
} as const;

function dateLabel(date: string) {
  return new Date(date).toLocaleString('pt-BR');
}

export function PublicationHistory({
  merchant,
  kind,
  content,
  onCorrect,
}: {
  merchant: Merchant;
  kind: ContentKind;
  content: string;
  onCorrect?: (values?: { title: string; text: string }) => void;
}) {
  const { key, refresh } = useContentCache(merchant);
  const [history, setHistory] = useState<'price' | 'publication'>();
  const [cursors, setCursors] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [allRevisions, setAllRevisions] = useState(false);
  const moderation = useQuery({
    queryKey: [...key, 'moderation', kind, content],
    queryFn: () => loadModerationHistory(merchant.id, kind, content),
  });
  const activity = useQuery({
    queryKey: [...key, 'history', kind, content, history, cursors.at(-1)],
    queryFn: () =>
      loadActivityHistory(merchant.id, kind, content, history ?? 'publication', cursors.at(-1)),
    enabled: !!history,
  });
  const previous = moderation.data?.[0]?.correction ? moderation.data[0] : undefined;
  return (
    <>
      <SectionTitle title={historyLabels.moderation} compact />
      {moderation.isPending && <CatalogEmpty message="Carregando revisões…" />}
      {moderation.isError && <QueryError retry={() => void moderation.refetch()} />}
      {moderation.data?.length === 0 && <CatalogEmpty message="Nenhum registro de moderação." />}
      {(allRevisions ? moderation.data : moderation.data?.slice(0, 2))?.map((revision) => (
        <CatalogEmpty
          key={revision.id}
          message={[
            revision.title,
            revision.text,
            revision.pending ? 'Correção aguardando análise · ' + dateLabel(revision.date) : null,
            ...revision.decisions.map(
              (decision) =>
                (decision.state === 'blocked' && revision.correction
                  ? 'Correção recusada'
                  : decisions[decision.state]) +
                ' · ' +
                dateLabel(decision.date) +
                '\n' +
                decision.reason,
            ),
          ]
            .filter(Boolean)
            .join('\n')}
        />
      ))}
      {(moderation.data?.length ?? 0) > 2 && (
        <CatalogAction
          label={
            allRevisions ? 'Recolher histórico anterior' : 'Ver histórico anterior de moderação'
          }
          tone="row"
          accessibilityState={{ expanded: allRevisions }}
          onPress={() => setAllRevisions(!allRevisions)}
        />
      )}
      <CatalogAction
        label="Atualizar situação e históricos"
        tone="secondary"
        loading={refreshing}
        onPress={() => {
          setRefreshing(true);
          void refresh().finally(() => setRefreshing(false));
        }}
      />
      {onCorrect && moderation.isSuccess && (
        <CatalogAction
          label={previous ? 'Editar e reenviar correção' : 'Editar versão corrigida'}
          onPress={() =>
            onCorrect(
              previous?.text != null ? { title: previous.title, text: previous.text } : undefined,
            )
          }
        />
      )}
      <CatalogAction
        label="Histórico de publicação e catálogo"
        tone="row"
        accessibilityState={{ expanded: history === 'publication' }}
        onPress={() => {
          setCursors([]);
          setHistory(history === 'publication' ? undefined : 'publication');
        }}
      />
      {(kind === 'product_listing' || kind === 'service_listing') && (
        <CatalogAction
          label="Histórico de preços"
          tone="row"
          accessibilityState={{ expanded: history === 'price' }}
          onPress={() => {
            setCursors([]);
            setHistory(history === 'price' ? undefined : 'price');
          }}
        />
      )}
      {history && (
        <>
          <SectionTitle title={historyLabels[history]} compact />
          {activity.isPending && <CatalogEmpty message="Carregando histórico…" />}
          {activity.isError && <QueryError retry={() => void activity.refetch()} />}
          {activity.data?.length === 0 && <CatalogEmpty message="Nenhum registro nesta página." />}
          {activity.data?.map((item) => (
            <CatalogEmpty
              key={item.id}
              message={[item.label, dateLabel(item.date), item.detail].filter(Boolean).join(' · ')}
            />
          ))}
          {cursors.length > 0 && (
            <CatalogAction
              label="Página anterior do histórico"
              tone="secondary"
              onPress={() => setCursors(cursors.slice(0, -1))}
            />
          )}
          {activity.data?.length === 25 && (
            <CatalogAction
              label="Próxima página do histórico"
              tone="secondary"
              onPress={() => {
                const last = activity.data?.at(-1);
                if (last) setCursors([...cursors, last.id]);
              }}
            />
          )}
        </>
      )}
    </>
  );
}
