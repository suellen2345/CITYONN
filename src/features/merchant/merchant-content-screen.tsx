import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { tokens } from '@/theme';

import type { Merchant } from './merchant-authority';
import { Choice } from './merchant-commercial-screen';
import {
  changeContentState,
  kindLabels,
  loadCommercialCounts,
  loadContentPage,
  situationLabels,
  type ContentAction,
  type ContentKind,
  type ContentRow,
  type Situation,
} from './merchant-content';
import { MerchantField } from './merchant-fields';
import { useMerchantSession } from './merchant-session';

const kindOptions = [
  { id: 'all', name: 'Todos os tipos' },
  { id: 'product_listing', name: 'Produtos' },
  { id: 'service_listing', name: 'Serviços' },
  { id: 'promotion', name: 'Promoções' },
  { id: 'coupon', name: 'Cupons' },
  { id: 'event', name: 'Eventos' },
] satisfies { id: ContentKind | 'all'; name: string }[];

const situationOptions = [
  { id: 'all', name: 'Todas as situações' },
  ...Object.entries(situationLabels).map(([id, name]) => ({ id, name })),
];

const actionLabels: Record<ContentAction, string> = {
  publish: 'Publicar',
  pause: 'Pausar',
  reactivate: 'Reativar',
  archive: 'Arquivar',
  end: 'Encerrar campanha',
  confirm: 'Confirmar preço',
};
const attentionLabels = {
  moderation: 'Requer atenção da moderação',
  price: 'Preço desatualizado para comparação',
  catalog: 'Vínculo ao catálogo recusado',
  expiring: 'Promoção termina em até 3 dias',
};

export function useContentCache(merchant: Merchant) {
  const client = useQueryClient();
  const session = useMerchantSession();
  const key = ['merchant-content', session?.user.id, merchant.id] as const;
  return {
    key,
    refresh: () =>
      client.invalidateQueries({
        predicate: ({ queryKey }) =>
          (queryKey[0] === key[0] && queryKey[1] === key[1] && queryKey[2] === key[2]) ||
          (typeof queryKey[0] === 'string' && /^(get_|list_|search_|public-)/.test(queryKey[0])),
      }),
  };
}

export function MerchantDashboard({ merchant }: { merchant: Merchant }) {
  const router = useRouter();
  const { key } = useContentCache(merchant);
  const dashboard = useQuery({
    queryKey: [...key, 'counts'],
    queryFn: () => loadCommercialCounts(merchant.id),
  });
  const moderated = useQuery({
    queryKey: [...key, 'moderated'],
    queryFn: () => loadContentPage(merchant.id, { situation: 'moderated' }),
  });
  if (dashboard.isPending) return <CatalogEmpty message="Carregando indicadores…" />;
  if (dashboard.isError) return <QueryError retry={() => void dashboard.refetch()} />;
  return (
    <>
      <SectionTitle title="Situações comerciais registradas" compact />
      <View style={styles.metrics}>
        {dashboard.data.map(({ status, count }) => (
          <View key={status} style={styles.metric}>
            <Text style={styles.count}>{count}</Text>
            <Text style={styles.text}>
              {status === 'published' ? 'Com publicação registrada' : situationLabels[status]}
            </Text>
          </View>
        ))}
      </View>
      <CatalogAction
        label="Moderação e correções"
        tone="row"
        onPress={() =>
          router.push({
            pathname: '/anunciante/[secao]',
            params: { secao: 'conteudos', situacao: 'moderated' },
          })
        }
      />
      {moderated.isError && <QueryError retry={() => void moderated.refetch()} />}
      {moderated.data?.items.slice(0, 3).map((item) => (
        <Text key={item.kind + item.id} style={styles.text}>
          {item.title} ·{' '}
          {item.moderation === 'in_review' ? 'Correção em revisão' : 'Retirado por moderação'}
        </Text>
      ))}
      <CatalogAction
        label="Conteúdos que precisam de atenção"
        tone="row"
        onPress={() =>
          router.push({
            pathname: '/anunciante/[secao]',
            params: { secao: 'conteudos', situacao: 'attention' },
          })
        }
      />
      <CatalogAction
        label="Abrir central de conteúdos"
        onPress={() =>
          router.push({ pathname: '/anunciante/[secao]', params: { secao: 'conteudos' } })
        }
      />
    </>
  );
}

export function QueryError({ retry }: { retry: () => void }) {
  return (
    <>
      <CatalogEmpty message="Não foi possível carregar os dados comerciais." />
      <CatalogAction label="Tentar novamente" tone="secondary" onPress={retry} />
    </>
  );
}

export function MerchantContentCenter({
  merchant,
  initialSituation,
}: {
  merchant: Merchant;
  initialSituation?: 'attention' | 'moderated';
}) {
  const router = useRouter();
  const { key, refresh } = useContentCache(merchant);
  const [kind, setKind] = useState<ContentKind | 'all'>('all');
  const [situation, setSituation] = useState<string>(initialSituation ?? 'all');
  const [input, setInput] = useState('');
  const [term, setTerm] = useState('');
  const [cursors, setCursors] = useState<Pick<ContentRow, 'id' | 'kind'>[]>([]);
  const [creating, setCreating] = useState(false);
  const [confirmation, setConfirmation] = useState<{ row: ContentRow; action: ContentAction }>();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const cursor = cursors.at(-1);
  const page = useQuery({
    queryKey: [...key, 'page', kind, situation, term, cursor],
    queryFn: () =>
      loadContentPage(
        merchant.id,
        {
          kind: kind === 'all' ? undefined : kind,
          situation: isSituation(situation) ? situation : undefined,
          query: term || undefined,
        },
        cursor,
      ),
  });

  const sections = {
    product_listing: 'produto',
    service_listing: 'servico',
    promotion: 'promocao',
    coupon: 'cupom',
    event: 'evento',
  } as const;

  function openListing(section: (typeof sections)[ContentKind], content?: string) {
    router.push({ pathname: '/anunciante/[secao]', params: { secao: section, id: content } });
  }

  async function run(row: ContentRow, action: ContentAction) {
    if (busy) return;
    setBusy(true);
    setConfirmation(undefined);
    setFeedback('');
    try {
      await changeContentState(merchant.id, row.kind, row.id, action);
      await refresh();
      setFeedback(
        action === 'confirm' ? 'Preço confirmado sem alteração do valor.' : 'Situação atualizada.',
      );
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Não foi possível concluir a operação.');
    } finally {
      setBusy(false);
    }
  }

  function resetPage() {
    setCursors([]);
    setConfirmation(undefined);
    setFeedback('');
  }

  return (
    <>
      {merchant.status !== 'suspended' && (
        <>
          <CatalogAction
            label={creating ? 'Fechar opções de criação' : 'Criar publicação'}
            disabled={busy}
            accessibilityState={{ expanded: creating }}
            onPress={() => setCreating(!creating)}
          />
          {creating &&
            kindOptions.map(
              ({ id }) =>
                id !== 'all' && (
                  <CatalogAction
                    key={id}
                    label={kindLabels[id]}
                    tone="row"
                    onPress={() => openListing(sections[id])}
                  />
                ),
            )}
        </>
      )}
      <MerchantField
        label="Buscar nos seus conteúdos"
        value={input}
        onChangeText={setInput}
        editable={!busy}
        maxLength={120}
        returnKeyType="search"
        onSubmitEditing={() => {
          setTerm(input.trim());
          resetPage();
        }}
      />
      <CatalogAction
        label="Buscar"
        tone="secondary"
        disabled={busy}
        onPress={() => {
          setTerm(input.trim());
          resetPage();
        }}
      />
      <Choice
        label="Tipo"
        items={kindOptions}
        value={kind}
        disabled={busy}
        onChange={(next) => {
          setKind(next);
          resetPage();
        }}
      />
      <Choice
        label="Situação"
        items={situationOptions}
        value={situation}
        disabled={busy}
        onChange={(next) => {
          setSituation(next);
          resetPage();
        }}
      />
      {feedback !== '' && <CatalogEmpty message={feedback} />}
      {page.isPending && <CatalogEmpty message="Carregando conteúdos…" />}
      {page.isError && <QueryError retry={() => void page.refetch()} />}
      {page.data?.items.length === 0 && (
        <CatalogEmpty message="Nenhum conteúdo para estes filtros." />
      )}
      {page.data?.items.map((row) => {
        const editable =
          row.situation !== 'ended' &&
          row.situation !== 'expired' &&
          row.moderation === 'clear' &&
          row.status !== 'archived' &&
          merchant.status !== 'suspended' &&
          (row.status === 'draft' || merchant.status === 'approved');
        const pending =
          confirmation?.row.id === row.id && confirmation.row.kind === row.kind
            ? confirmation.action
            : undefined;
        return (
          <View key={row.kind + row.id} style={styles.card}>
            <SectionTitle title={row.title} compact />
            <Text style={styles.text}>
              {kindLabels[row.kind]} ·{' '}
              {row.situation === 'moderated' && row.moderation === 'in_review'
                ? 'Correção em revisão'
                : situationLabels[row.situation]}
            </Text>
            <Text style={styles.text}>
              {(row.endsAt ? 'Vigência até ' : 'Atualizado em ') +
                new Date(row.endsAt ?? row.updatedAt).toLocaleDateString('pt-BR')}
            </Text>
            {row.attention.map((reason) => (
              <Text key={reason} style={styles.text}>
                {attentionLabels[reason]}
              </Text>
            ))}
            <CatalogAction
              label={
                row.moderation !== 'clear'
                  ? 'Ver moderação e correções'
                  : editable
                    ? 'Editar'
                    : 'Ver detalhes'
              }
              tone="secondary"
              disabled={busy}
              onPress={() => openListing(sections[row.kind], row.id)}
            />
            {merchant.status === 'approved' &&
              availableActions(row).map((action) => (
                <CatalogAction
                  key={action}
                  label={actionLabels[action]}
                  tone="text"
                  disabled={busy || !!pending}
                  onPress={() =>
                    action === 'archive' || action === 'end' || action === 'pause'
                      ? setConfirmation({ row, action })
                      : void run(row, action)
                  }
                />
              ))}
            {pending && (
              <>
                <Text style={styles.text}>
                  {pending === 'pause'
                    ? 'Retirar este conteúdo temporariamente da exibição pública?'
                    : pending === 'end'
                      ? 'Encerrar a campanha agora? Esta ação é definitiva.'
                      : 'Arquivar este conteúdo? Esta ação é definitiva.'}
                </Text>
                <CatalogAction
                  label={'Confirmar · ' + actionLabels[pending]}
                  onPress={() => void run(row, pending)}
                  disabled={busy}
                />
                <CatalogAction
                  label="Cancelar"
                  tone="secondary"
                  onPress={() => setConfirmation(undefined)}
                />
              </>
            )}
          </View>
        );
      })}
      {cursors.length > 0 && (
        <CatalogAction
          label="Página anterior"
          tone="secondary"
          disabled={busy}
          onPress={() => {
            setCursors(cursors.slice(0, -1));
            setConfirmation(undefined);
          }}
        />
      )}
      {page.data?.hasMore && (
        <CatalogAction
          label="Próxima página"
          tone="secondary"
          disabled={busy}
          onPress={() => {
            const last = page.data.items.at(-1);
            if (last) setCursors([...cursors, { id: last.id, kind: last.kind }]);
            setConfirmation(undefined);
          }}
        />
      )}
    </>
  );
}

function isSituation(value: string): value is Situation {
  return Object.hasOwn(situationLabels, value);
}

function availableActions(row: ContentRow): ContentAction[] {
  if (row.status === 'archived') return [];
  const actions: ContentAction[] = [];
  const live =
    row.situation === 'published' || row.situation === 'scheduled' || row.situation === 'paused';
  const listing = row.kind === 'product_listing' || row.kind === 'service_listing';
  if (row.moderation === 'clear') {
    if (row.situation === 'draft') actions.push('publish');
    if (row.situation === 'paused') actions.push('reactivate');
    if (live && row.status === 'published') actions.push('pause');
    if (row.kind === 'product_listing') actions.push('confirm');
  }
  if (!listing && live) actions.push('end');
  return [...actions, 'archive'];
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: tokens.colors.card,
    borderColor: tokens.colors.border,
    borderWidth: 1,
    borderRadius: tokens.radii.field,
    padding: tokens.spacing.md,
    gap: tokens.spacing.sm,
  },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  metric: {
    flexGrow: 1,
    flexBasis: '45%',
    borderRadius: tokens.radii.field,
    backgroundColor: tokens.colors.card,
    padding: tokens.spacing.md,
  },
  count: { ...tokens.typography.body, fontWeight: '700', color: tokens.colors.textPrimary },
  text: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
