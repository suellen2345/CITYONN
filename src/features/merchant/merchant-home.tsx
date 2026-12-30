import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon, type AppIconName } from '@/components/app-icon';
import { CatalogAction } from '@/components/catalog-action';
import { SectionTitle } from '@/components/section-title';
import { listRemoteCities } from '@/services/catalog/remote-catalog';
import { tokens } from '@/theme';

import type { Merchant } from './merchant-authority';
import { loadDashboard } from './merchant-commercial';
import { QueryError, useContentCache } from './merchant-content-screen';
import { loadMerchantSummary, loadPublicMerchantSummary } from './merchant-dashboard-data';
import { MerchantMedia } from './merchant-media';
import { registrationRequirements, type RegistrationStep } from './merchant-registration';

const states = {
  draft: { title: 'Cadastro incompleto', icon: 'briefcase', color: tokens.colors.attention },
  in_review: { title: 'Cadastro em análise', icon: 'info', color: tokens.colors.info },
  approved: { title: 'Cadastro aprovado', icon: 'store', color: tokens.colors.success },
  rejected: { title: 'Cadastro precisa de correção', icon: 'info', color: tokens.colors.attention },
  suspended: { title: 'Cadastro suspenso', icon: 'info', color: tokens.colors.error },
} satisfies Record<Merchant['status'], { title: string; icon: AppIconName; color: string }>;

export function MerchantHome({
  merchant,
  reason,
}: {
  merchant?: Merchant & { name: string };
  reason?: string;
}) {
  const router = useRouter();
  const state = merchant?.status ?? 'draft';

  function registration(step?: RegistrationStep) {
    router.push({ pathname: '/anunciante/[secao]', params: { secao: 'cadastro', etapa: step } });
  }

  function create() {
    router.push({ pathname: '/anunciante/[secao]', params: { secao: 'criar' } });
  }

  if (!merchant) {
    return (
      <View style={styles.panel}>
        <StatusBadge state="draft" />
        <SectionTitle title="Cadastre seu negócio" compact />
        <Text style={styles.body}>
          Informe os dados do negócio, onde você atende e como os clientes podem entrar em contato.
          Depois, envie o cadastro para análise.
        </Text>
        <CatalogAction label="Começar cadastro" onPress={() => registration()} />
      </View>
    );
  }

  return (
    <>
      <BusinessIdentity merchant={merchant} />
      {state === 'approved' ? (
        <>
          <CatalogAction label="Criar publicação" icon="sparkles" onPress={create} />
          <ApprovedSummary merchant={merchant} />
        </>
      ) : (
        <View style={styles.panel}>
          {state === 'draft' ? (
            <RegistrationProgress merchant={merchant} open={registration} />
          ) : state === 'in_review' ? (
            <>
              <SectionTitle title="Enviamos seu cadastro para análise" compact />
              <Text style={styles.body}>
                Enquanto aguarda, você pode preparar rascunhos. A publicação fica disponível quando
                o cadastro for aprovado.
              </Text>
              <CatalogAction label="Acompanhar cadastro" onPress={() => registration('Revisão')} />
              <CatalogAction label="Preparar rascunho" tone="neutral" onPress={create} />
            </>
          ) : state === 'rejected' ? (
            <>
              <SectionTitle title="Revise as informações solicitadas" compact />
              <Text style={styles.body}>
                {reason ?? 'Consulte a revisão do cadastro antes de reenviar seus dados.'}
              </Text>
              <RegistrationProgress merchant={merchant} open={registration} correction />
            </>
          ) : (
            <>
              <SectionTitle title="Seu cadastro está disponível para consulta" compact />
              <Text style={styles.body}>Alterações e novas publicações estão bloqueadas.</Text>
              {reason && <Text style={styles.body}>{reason}</Text>}
              <CatalogAction
                label="Consultar perfil"
                tone="neutral"
                onPress={() =>
                  router.push({ pathname: '/anunciante/[secao]', params: { secao: 'perfil' } })
                }
              />
            </>
          )}
        </View>
      )}
    </>
  );
}

function useRegistrationProfile(merchant: Merchant) {
  const { key } = useContentCache(merchant);
  return useQuery({
    queryKey: [...key, 'profile'],
    queryFn: () => loadDashboard(merchant.id),
  });
}

function StatusBadge({ state }: { state: Merchant['status'] }) {
  const status = states[state];
  return (
    <View style={styles.badge}>
      <AppIcon name={status.icon} size={15} color={status.color} />
      <Text style={[styles.badgeText, { color: status.color }]}>{status.title}</Text>
    </View>
  );
}

function BusinessIdentity({ merchant }: { merchant: Merchant & { name: string } }) {
  const profile = useRegistrationProfile(merchant);
  const cities = useQuery({
    queryKey: ['merchant-identity-cities'],
    queryFn: ({ signal }) => listRemoteCities(signal),
    enabled: Boolean(profile.data?.cities.length),
    staleTime: 5 * 60_000,
  });
  const cityNames = cities.data
    ?.filter((city) => profile.data?.cities.includes(city.id))
    .map((city) => city.name + ' · ' + city.state);
  const media = profile.data?.profile.logo_media_id;
  const fallback = <AppIcon name="store" size={29} color={tokens.colors.accentText} />;
  return (
    <View style={[styles.panel, styles.identity]}>
      <View style={styles.identityRow}>
        <View style={styles.logo}>
          {media ? (
            <MerchantMedia key={media} media={media} style={styles.logoImage} fallback={fallback} />
          ) : (
            fallback
          )}
        </View>
        <View style={styles.identityText}>
          <Text style={styles.businessName}>
            {profile.data?.profile.display_name ?? merchant.name}
          </Text>
          {cityNames?.length ? <Text style={styles.body}>{cityNames.join(' • ')}</Text> : null}
          {(cities.isError || profile.isError) && !cityNames?.length && (
            <Text style={styles.body}>Cidade indisponível</Text>
          )}
        </View>
      </View>
      <StatusBadge state={merchant.status} />
    </View>
  );
}

function RegistrationProgress({
  merchant,
  open,
  correction = false,
}: {
  merchant: Merchant;
  open: (step?: RegistrationStep) => void;
  correction?: boolean;
}) {
  const query = useRegistrationProfile(merchant);
  const requirements = query.data ? registrationRequirements(query.data) : [];
  const pending = requirements.filter((item) => !item.complete);
  const completed = requirements.length - pending.length;

  return (
    <>
      {!correction && (
        <>
          <SectionTitle title="Prepare seu cadastro" compact />
          <Text style={styles.body}>
            Complete as informações obrigatórias e envie o cadastro para análise.
          </Text>
        </>
      )}
      {query.isPending && <HomeLoading label="Verificando informações do cadastro…" />}
      {query.isError && <QueryError retry={() => void query.refetch()} />}
      {query.data && (
        <>
          <Text style={styles.progressLabel}>
            {completed} de {requirements.length} requisitos preenchidos
          </Text>
          <View
            style={styles.progress}
            accessibilityRole="progressbar"
            accessibilityLabel="Progresso do cadastro"
            accessibilityValue={{ min: 0, max: requirements.length, now: completed }}
          >
            {requirements.map((item) => (
              <View
                key={item.label}
                style={[styles.segment, item.complete && styles.segmentDone]}
              />
            ))}
          </View>
          {pending.map((item) => (
            <CatalogAction
              key={item.label}
              label={item.label}
              tone="row"
              onPress={() => open(item.step)}
            />
          ))}
        </>
      )}
      <CatalogAction
        label={correction ? 'Abrir cadastro para corrigir' : 'Continuar cadastro'}
        onPress={() =>
          open(correction ? 'Revisão' : (pending[0]?.step ?? (query.data ? 'Revisão' : undefined)))
        }
      />
    </>
  );
}

function HomeLoading({ label }: { label: string }) {
  return (
    <View style={styles.identityRow} accessibilityLiveRegion="polite">
      <ActivityIndicator color={tokens.colors.accentText} />
      <Text style={styles.body}>{label}</Text>
    </View>
  );
}

function ApprovedSummary({ merchant }: { merchant: Merchant }) {
  const router = useRouter();
  const { key } = useContentCache(merchant);
  const query = useQuery({
    queryKey: [...key, 'summary'],
    queryFn: () => loadMerchantSummary(merchant.id),
  });

  function open(situacao?: string, tipo?: string) {
    router.push({
      pathname: '/anunciante/[secao]',
      params: { secao: 'conteudos', situacao, tipo },
    });
  }

  const profile = useRegistrationProfile(merchant);
  const cities = profile.data?.cities;
  const visibility = useQuery({
    queryKey: [...key, 'public-summary', cities],
    enabled: Boolean(cities),
    queryFn: ({ signal }) => loadPublicMerchantSummary(merchant.id, cities ?? [], signal),
  });
  const data = query.data;
  return (
    <>
      {query.isPending && <HomeLoading label="Carregando publicações…" />}
      {query.isError && <QueryError retry={() => void query.refetch()} />}
      {data && (data.corrections > 0 || data.stalePrices > 0 || data.expiring > 0) && (
        <View style={styles.group}>
          <SectionTitle title="O que precisa de atenção" compact />
          {data.corrections > 0 && (
            <CatalogAction
              label={data.corrections + ' para corrigir'}
              icon="info"
              tone="row"
              onPress={() => open('moderated')}
            />
          )}
          {data.stalePrices > 0 && (
            <CatalogAction
              label={'Preços a confirmar (' + data.stalePrices + ')'}
              icon="basket"
              tone="row"
              onPress={() => open('attention', 'product_listing')}
            />
          )}
          {data.expiring > 0 && (
            <CatalogAction
              label={'Promoções a vencer em até 3 dias (' + data.expiring + ')'}
              icon="calendar"
              tone="row"
              onPress={() => open('attention', 'promotion')}
            />
          )}
        </View>
      )}
      <View style={styles.group}>
        <SectionTitle title="Suas publicações" compact />
        {cities && visibility.isPending && (
          <HomeLoading label="Verificando a exibição no CITYONN…" />
        )}
        {(visibility.isError || profile.isError) && (
          <>
            <Text style={styles.body}>
              Não foi possível verificar quais publicações aparecem no app público.
            </Text>
            <CatalogAction
              label="Verificar novamente"
              tone="neutral"
              onPress={() => void (profile.isError ? profile.refetch() : visibility.refetch())}
            />
          </>
        )}
        <View style={styles.metrics}>
          {visibility.data && (
            <>
              <Metric
                value={visibility.data.active}
                label="Publicações ativas"
                icon="megaphone"
                onPress={() => open('published')}
              />
              <Metric
                value={visibility.data.products}
                label="Produtos anunciados"
                icon="basket"
                onPress={() => open('published', 'product_listing')}
              />
              <Metric
                value={visibility.data.offers}
                label="Ofertas vigentes"
                icon="percent"
                onPress={() => open('published', 'promotion')}
              />
            </>
          )}
          {data && (
            <>
              <Metric
                value={data.drafts}
                label="Rascunhos"
                icon="briefcase"
                onPress={() => open('draft')}
              />
              <Metric
                value={data.corrections}
                label="Para corrigir"
                icon="info"
                onPress={() => open('moderated')}
              />
            </>
          )}
        </View>
        {visibility.data && (
          <Text style={styles.body}>
            Os indicadores de atividade contam o que aparece no CITYONN nas suas cidades de atuação.
          </Text>
        )}
      </View>
      <View style={styles.group}>
        <SectionTitle title="Gerenciar negócio" compact />
        <CatalogAction
          label="Meu perfil"
          icon="user"
          tone="row"
          onPress={() =>
            router.push({ pathname: '/anunciante/[secao]', params: { secao: 'perfil' } })
          }
        />
        <CatalogAction
          label="Todas as publicações"
          icon="megaphone"
          tone="row"
          onPress={() => open()}
        />
        <CatalogAction
          label="Minhas ofertas"
          icon="percent"
          tone="row"
          onPress={() => open(undefined, 'promotion')}
        />
      </View>
    </>
  );
}

function Metric({
  value,
  label,
  icon,
  onPress,
}: {
  value: number;
  label: string;
  icon: AppIconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label + ', ' + value}
      onPress={onPress}
      style={({ pressed }) => [styles.metric, pressed && styles.pressed]}
    >
      <View style={styles.metricTop}>
        <AppIcon name={icon} size={19} color={tokens.colors.accentText} />
        <AppIcon name="chevron-right" size={17} color={tokens.colors.textMuted} />
      </View>
      <Text style={styles.number}>{value}</Text>
      <Text style={styles.body}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: tokens.colors.surface,
    borderColor: tokens.colors.elevated,
    borderWidth: 1,
    borderRadius: tokens.radii.card,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
  },
  identity: { backgroundColor: tokens.colors.card },
  identityRow: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md },
  identityText: { flex: 1, gap: tokens.spacing.xs },
  businessName: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  logo: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.elevated,
    borderRadius: tokens.radii.field,
    overflow: 'hidden',
  },
  logoImage: { width: '100%', height: '100%' },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.xs,
    paddingVertical: tokens.spacing.xs,
    paddingHorizontal: tokens.spacing.sm,
    borderRadius: tokens.radii.field,
    backgroundColor: tokens.colors.elevated,
  },
  badgeText: { ...tokens.typography.caption, flexShrink: 1 },
  body: { ...tokens.typography.secondary, color: tokens.colors.textMuted, lineHeight: 21 },
  progressLabel: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  progress: { flexDirection: 'row', gap: tokens.spacing.xs },
  segment: {
    flex: 1,
    height: tokens.spacing.xs,
    backgroundColor: tokens.colors.elevated,
    borderRadius: tokens.radii.pill,
  },
  segmentDone: { backgroundColor: tokens.colors.accentText },
  group: { gap: tokens.spacing.sm },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  metric: {
    flexBasis: '46%',
    flexGrow: 1,
    backgroundColor: tokens.colors.surface,
    borderColor: tokens.colors.elevated,
    borderWidth: 1,
    borderRadius: tokens.radii.field,
    padding: tokens.spacing.md,
    gap: tokens.spacing.xs,
  },
  metricTop: { flexDirection: 'row', justifyContent: 'space-between' },
  number: { ...tokens.typography.display, color: tokens.colors.textPrimary },
  pressed: { opacity: tokens.interaction.pressedOpacity },
});
