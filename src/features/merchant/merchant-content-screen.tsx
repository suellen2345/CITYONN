import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { tokens } from '@/theme';

import type { Merchant } from './merchant-authority';
import { loadCampaign } from './merchant-campaign';
import {
  PublicationChips,
  PublicationOption,
  PublicationPhoto,
  publicationPrice,
} from './merchant-publication-ui';
import { Choice } from './merchant-commercial-screen';
import {
  changeContentState,
  kindLabels,
  contentSections,
  isSituation,
  loadContentPage,
  loadListing,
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
  { id: 'all', name: 'Todas' },
  ...Object.entries(situationLabels).map(([id, name]) => ({ id, name })),
];

const actionLabels: Record<ContentAction, string> = {
  publish: 'Revisar e publicar',
  pause: 'Pausar',
  reactivate: 'Reativar',
  archive: 'Arquivar',
  end: 'Encerrar publicação',
  confirm: 'Confirmar preço',
};
const actionConsequences: Record<ContentAction, string> = {
  publish: 'A publicação ficará visível no CITYONN conforme as regras de exibição.',
  pause: 'A publicação ficará fora do CITYONN até você reativá-la.',
  reactivate: 'A publicação voltará a aparecer no CITYONN se estiver dentro da validade.',
  end: 'A divulgação será encerrada agora. Em uma promoção, o preço normal volta a valer.',
  archive: 'A publicação sairá de circulação. O histórico fica disponível para consulta.',
  confirm: 'O valor salvo continua igual. A confirmação atualiza a data usada na comparação.',
};
const statusColors: Record<Situation, string> = {
  published: tokens.colors.success,
  draft: tokens.colors.textSecondary,
  paused: tokens.colors.attention,
  expired: tokens.colors.advertiseHighlight,
  archived: tokens.colors.textMuted,
  moderated: tokens.colors.error,
  scheduled: tokens.colors.info,
  ended: tokens.colors.textMuted,
  attention: tokens.colors.attention,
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
  return (
    <>
      <SectionTitle compact title="O que você quer anunciar?" />
      {kindOptions.map(
        ({ id }) =>
          id !== 'all' && (
            <PublicationOption
              key={id}
              kind={id}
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
  const running = useRef(false);
  const [expanded, setExpanded] = useState<string>();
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

  const details = useQueries({
    queries: (page.data?.items ?? []).map((row) => ({
      queryKey: [...key, 'card', row.kind, row.id, row.updatedAt],
      queryFn: async () => {
        if (row.kind === 'product_listing' || row.kind === 'service_listing') {
          const listing = await loadListing(merchant.id, row.kind, row.id);
          return { media: listing.media, price: listing.price, pricing: listing.pricing };
        }
        const campaign = await loadCampaign(merchant.id, row.kind, row.id);
        return {
          media: campaign.media,
          price: campaign.promotion?.price ?? campaign.event?.price,
          pricing: undefined,
        };
      },
      staleTime: 60_000,
      retry: false,
    })),
  });

  function openListing(section: (typeof contentSections)[ContentKind], content?: string) {
    router.push({ pathname: '/anunciante/[secao]', params: { secao: section, id: content } });
  }

  async function run(row: ContentRow, action: ContentAction) {
    if (running.current) return;
    running.current = true;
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
      running.current = false;
      setBusy(false);
    }
  }

  function search() {
    setTerm(input.trim());
    resetPage();
  }

  function resetPage() {
    setExpanded(undefined);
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
      <View style={styles.search}>
        <Text style={styles.label}>Buscar por nome</Text>
        <View style={styles.summary}>
          <View style={styles.details}>
            <MerchantField
              label="Buscar por nome"
              hideLabel
              placeholder="Ex.: café, manicure, feira"
              value={input}
              onChangeText={setInput}
              editable={!busy}
              maxLength={120}
              returnKeyType="search"
              onSubmitEditing={search}
            />
          </View>
          <CatalogAction label="Buscar" tone="neutral" disabled={busy} onPress={search} />
        </View>
      </View>
      <Text style={styles.label}>Situação</Text>
      <ScrollView horizontal keyboardShouldPersistTaps="handled">
        <PublicationChips
          items={situationOptions}
          value={situation}
          disabled={busy}
          onChange={(next) => {
            setSituation(next);
            resetPage();
          }}
        />
      </ScrollView>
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
      {feedback !== '' && <CatalogEmpty message={feedback} />}
      {page.isPending && <CatalogEmpty message="Carregando publicações…" />}
      {page.isError && <QueryError retry={() => void page.refetch()} />}
      {page.data?.items.length === 0 && (
        <CatalogEmpty message="Nenhuma publicação para estes filtros." />
      )}
      {page.data?.items.map((row, index) => {
        const detail = details[index]?.data;
        const rowKey = row.kind + row.id;
        const actions = merchant.status === 'approved' ? availableActions(row) : [];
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
          <View key={rowKey} style={styles.card}>
            <View style={styles.summary}>
              <PublicationPhoto kind={row.kind} media={detail?.media} />
              <View style={styles.details}>
                <Text style={styles.text}>{kindLabels[row.kind]}</Text>
                <Text style={styles.label}>{row.title}</Text>
                {detail?.pricing === 'quote' && <Text style={styles.text}>Sob consulta</Text>}
                {detail?.price != null && (
                  <Text style={styles.price}>
                    {detail.pricing === 'from' ? 'A partir de ' : ''}
                    {publicationPrice(detail.price)}
                  </Text>
                )}
              </View>
            </View>
            <Text
              style={[
                styles.status,
                {
                  color:
                    row.moderation === 'in_review'
                      ? tokens.colors.info
                      : statusColors[row.situation],
                },
              ]}
            >
              {row.situation === 'moderated' && row.moderation === 'in_review'
                ? 'Correção em análise'
                : situationLabels[row.situation]}
            </Text>
            {row.attention.map((reason) => (
              <Text key={reason} style={styles.text}>
                {attentionLabels[reason]}
              </Text>
            ))}
            <View style={styles.cardActions}>
              <CatalogAction
                label={
                  row.moderation !== 'clear'
                    ? 'Ver moderação e correções'
                    : editable
                      ? 'Editar'
                      : 'Ver detalhes'
                }
                style={styles.details}
                tone="secondary"
                disabled={busy}
                onPress={() => openListing(contentSections[row.kind], row.id)}
              />
              {actions.length > 0 && (
                <CatalogAction
                  label={expanded === rowKey ? 'Fechar ações' : 'Mais ações'}
                  tone="text"
                  disabled={busy}
                  accessibilityState={{ expanded: expanded === rowKey }}
                  onPress={() => {
                    setExpanded(expanded === rowKey ? undefined : rowKey);
                    setConfirmation(undefined);
                  }}
                />
              )}
            </View>
            {expanded === rowKey &&
              actions.map((action) => (
                <CatalogAction
                  key={action}
                  label={actionLabels[action]}
                  tone="row"
                  disabled={busy || !!pending}
                  onPress={() =>
                    action === 'publish'
                      ? openListing(contentSections[row.kind], row.id)
                      : setConfirmation({ row, action })
                  }
                />
              ))}
            {pending && (
              <>
                <Text style={styles.text}>{actionConsequences[pending]}</Text>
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
  search: { gap: tokens.spacing.sm },
  cardActions: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs },
  summary: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md },
  details: { flex: 1, gap: tokens.spacing.xs },
  label: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  text: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
  price: { ...tokens.typography.price, color: tokens.colors.textPrimary },
  status: {
    ...tokens.typography.caption,
    alignSelf: 'flex-start',
    backgroundColor: tokens.colors.elevated,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
    borderRadius: tokens.radii.pill,
  },
});
