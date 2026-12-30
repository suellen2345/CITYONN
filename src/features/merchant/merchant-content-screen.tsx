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
  contentSections,
  isSituation,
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

export function MerchantCreate() {
  const router = useRouter();
  const icons = {
    product_listing: 'basket',
    service_listing: 'briefcase',
    promotion: 'percent',
    coupon: 'ticket',
    event: 'calendar',
  } as const;
  return (
    <>
      <SectionTitle compact title="O que você quer anunciar?" />
      {kindOptions.map(
        ({ id }) =>
          id !== 'all' && (
            <CatalogAction
              key={id}
              label={kindLabels[id]}
              icon={icons[id]}
              tone="row"
              onPress={() =>
                router.push({
                  pathname: '/anunciante/[secao]',
                  params: { secao: contentSections[id] },
                })
              }
            />
          ),
      )}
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
  initialKind,
}: {
  merchant: Merchant;
  initialSituation?: Situation;
  initialKind?: ContentKind;
}) {
  const router = useRouter();
  const { key, refresh } = useContentCache(merchant);
  const [kind, setKind] = useState<ContentKind | 'all'>(initialKind ?? 'all');
  const [situation, setSituation] = useState<string>(initialSituation ?? 'all');
  const [input, setInput] = useState('');
  const [term, setTerm] = useState('');
  const [cursors, setCursors] = useState<Pick<ContentRow, 'id' | 'kind'>[]>([]);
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

  function openListing(section: (typeof contentSections)[ContentKind], content?: string) {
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
        <CatalogAction
          label="Criar publicação"
          icon="sparkles"
          disabled={busy}
          onPress={() =>
            router.push({ pathname: '/anunciante/[secao]', params: { secao: 'criar' } })
          }
        />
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
              onPress={() => openListing(contentSections[row.kind], row.id)}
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
  text: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
