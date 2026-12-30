import { QueryClientProvider } from '@tanstack/react-query';
import { Redirect, useRouter } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState, Pressable, StyleSheet } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { tokens } from '@/theme';
import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { catalogQueryClient } from '@/services/catalog/catalog-query-client';

import { merchantClient, validName } from './merchant-auth';
import {
  loadAuthority,
  loadMerchantName,
  loadMerchantReason,
  type Authority,
  type Merchant,
} from './merchant-authority';
import { CommercialProfile, CreateCommercialDraft } from './merchant-commercial-screen';
import { MerchantContentCenter, MerchantCreate } from './merchant-content-screen';
import { MerchantCampaignScreen } from './merchant-campaign-screen';
import { MerchantListingScreen } from './merchant-listing-screen';
import { MerchantField } from './merchant-fields';
import type { ContentKind, Situation } from './merchant-content';
import { MerchantHome } from './merchant-home';
import { MerchantNavigation } from './merchant-navigation';
import type { RegistrationStep } from './merchant-registration';
import { useMerchantSession } from './merchant-session';

const statusLabels: Record<Merchant['status'], string> = {
  draft: 'Cadastro em rascunho',
  in_review: 'Cadastro aguardando aprovação',
  approved: 'Anunciante aprovado',
  rejected: 'Cadastro indeferido ou com correções solicitadas',
  suspended: 'Anunciante suspenso',
};

type NamedMerchant = Merchant & { name: string };
type AreaContext = {
  merchant?: NamedMerchant;
  reason?: string;
  switchMerchant?: () => void;
  selectMerchant: (id: string) => void;
  markSubmitted: () => void;
  logout: ReactNode;
};
const Area = createContext<AreaContext | null>(null);

export function MerchantAreaLayout() {
  const session = useMerchantSession();
  if (session === undefined) return <AreaMessage message="Restaurando sessão…" />;
  if (!session?.user.email_confirmed_at) return <Redirect href="/entrar" />;
  return (
    <QueryClientProvider client={catalogQueryClient}>
      <MerchantGate key={session.user.id} userId={session.user.id} token={session.access_token} />
    </QueryClientProvider>
  );
}

function AreaMessage({ message, children }: { message: string; children?: ReactNode }) {
  return (
    <CatalogScreen title="Área do anunciante" showBack editorial>
      <CatalogEmpty message={message} />
      {children}
    </CatalogScreen>
  );
}

function MerchantGate({ userId, token }: { userId: string; token: string }) {
  const router = useRouter();
  const [version, setVersion] = useState(0);
  const [selected, setSelected] = useState<string>();
  const [snapshot, setSnapshot] = useState<{
    key: string;
    authority: Authority;
    merchants: NamedMerchant[];
    reason?: string;
  }>();
  const [failed, setFailed] = useState<string>();
  const [profileError, setProfileError] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);
  const authorityScope = JSON.stringify([token, selected]);
  const requestKey = JSON.stringify([authorityScope, version]);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') setVersion((current) => current + 1);
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (leaving) return;
    let active = true;
    async function read() {
      const authority = await loadAuthority(userId);
      const merchants = await Promise.all(
        authority.merchants.map(async (item) => ({
          ...item,
          name: await loadMerchantName(item.id),
        })),
      );
      const merchant =
        merchants.length === 1 ? merchants[0] : merchants.find((item) => item.id === selected);
      const reason = merchant ? await loadMerchantReason(merchant) : undefined;
      if (active) setSnapshot({ key: authorityScope, authority, merchants, reason });
    }
    void read().catch(() => {
      if (active) setFailed(requestKey);
    });
    return () => {
      active = false;
    };
  }, [authorityScope, requestKey, userId, leaving, selected]);

  function reload() {
    setSnapshot(undefined);
    setFailed(undefined);
    setVersion((current) => current + 1);
  }

  function select(id?: string) {
    reload();
    setSelected(id);
  }

  async function logout() {
    if (!merchantClient || busy) return;
    setSnapshot(undefined);
    setSelected(undefined);
    setLeaving(true);
    setBusy(true);
    setLogoutFailed(false);
    try {
      const { error } = await merchantClient.auth.signOut({ scope: 'local' });
      if (error) throw error;
      catalogQueryClient.removeQueries({ queryKey: ['merchant-content', userId] });
      router.replace('/entrar');
    } catch {
      setLogoutFailed(true);
    } finally {
      setBusy(false);
    }
  }

  async function initializeProfile() {
    if (busy) return;
    setProfileError(false);
    if (!validName(name.trim())) return setProfileError(true);
    setBusy(true);
    try {
      await loadAuthority(userId, name.trim());
      setName('');
      reload();
    } catch {
      setProfileError(true);
    } finally {
      setBusy(false);
    }
  }

  const logoutAction = (
    <CatalogAction label="Sair da conta" tone="text" loading={busy} onPress={() => void logout()} />
  );
  if (leaving) {
    return (
      <AreaMessage
        message={
          logoutFailed
            ? 'Não foi possível encerrar a sessão. Tente sair novamente.'
            : 'Encerrando sessão…'
        }
      >
        {logoutFailed && logoutAction}
      </AreaMessage>
    );
  }
  if (failed === requestKey) {
    return (
      <AreaMessage message="Não foi possível verificar o acesso à área do anunciante.">
        <CatalogAction label="Tentar novamente" onPress={reload} />
        {logoutAction}
      </AreaMessage>
    );
  }
  if (snapshot?.key !== authorityScope) return <AreaMessage message="Verificando acesso…" />;
  const { authority, merchants } = snapshot;
  if (authority.administrative) {
    return (
      <AreaMessage message="Esta conta está vinculada à administração.">{logoutAction}</AreaMessage>
    );
  }
  if (!authority.hasProfile) {
    return (
      <AreaMessage message="Informe seu nome para concluir a identificação da conta.">
        <MerchantField label="Seu nome" value={name} onChangeText={setName} autoComplete="name" />
        {profileError && (
          <CatalogEmpty message="Confira seu nome (até 120 caracteres) e tente novamente." />
        )}
        <CatalogAction label="Continuar" loading={busy} onPress={() => void initializeProfile()} />
        {logoutAction}
      </AreaMessage>
    );
  }
  const merchant =
    merchants.length === 1 ? merchants[0] : merchants.find((item) => item.id === selected);
  if (merchants.length > 1 && !merchant) {
    return (
      <CatalogScreen title="Escolher negócio" showBack editorial>
        {merchants.map((item) => (
          <CatalogAction
            key={item.id}
            label={item.name + ' · ' + statusLabels[item.status]}
            tone="row"
            onPress={() => select(item.id)}
          />
        ))}
        {logoutAction}
      </CatalogScreen>
    );
  }
  return (
    <Area.Provider
      key={merchant?.id}
      value={{
        merchant,
        reason: snapshot.reason,
        switchMerchant: merchants.length > 1 ? () => select() : undefined,
        selectMerchant: select,
        markSubmitted: () => {
          setSnapshot(
            (current) =>
              current && {
                ...current,
                reason: undefined,
                merchants: current.merchants.map((item) =>
                  item.id === merchant?.id ? { ...item, status: 'in_review' } : item,
                ),
              },
          );
        },
        logout: logoutAction,
      }}
    >
      <Stack screenOptions={{ headerShown: false }} />
    </Area.Provider>
  );
}

const sections = {
  cadastro: 'Cadastro comercial',
  dashboard: 'Meu negócio',
  perfil: 'Meu perfil',
  conteudos: 'Minhas publicações',
  criar: 'Criar publicação',
  configuracoes: 'Configurações',
  promocao: 'Promoção',
  cupom: 'Cupom',
  evento: 'Evento',
  produto: 'Produto',
  servico: 'Serviço',
};

export type MerchantSection = keyof typeof sections;

export function MerchantAreaScreen({
  section,
  content,
  initialSituation,
  initialKind,
  initialStep,
  saved = false,
}: {
  section?: MerchantSection;
  content?: string;
  initialSituation?: Situation;
  initialKind?: ContentKind;
  initialStep?: RegistrationStep;
  saved?: boolean;
}) {
  const area = useContext(Area);
  const router = useRouter();
  if (!area) return null;
  const { merchant, reason, switchMerchant, selectMerchant, markSubmitted, logout } = area;
  const registration = !merchant || ['draft', 'in_review', 'rejected'].includes(merchant.status);
  const destinations: MerchantSection[] = [];
  if (registration) destinations.push('cadastro');
  if (merchant) destinations.push('dashboard', 'perfil', 'conteudos');
  destinations.push('configuracoes');
  if (merchant && merchant.status !== 'suspended') destinations.push('criar');

  const campaign =
    section === 'promocao'
      ? 'promotion'
      : section === 'cupom'
        ? 'coupon'
        : section === 'evento'
          ? 'event'
          : undefined;
  const listing = section === 'produto' || section === 'servico';
  if (
    section &&
    !destinations.includes(section) &&
    !((listing || campaign) && merchant && (content || merchant.status !== 'suspended'))
  )
    return <Redirect href="/anunciante" />;

  const home = !section || section === 'dashboard';
  const tabbed = home || section === 'conteudos' || section === 'perfil';
  return (
    <>
      <CatalogScreen
        title={home ? 'Meu negócio' : sections[section]}
        subtitle={home ? undefined : merchant?.name}
        showBack={!tabbed}
        bottomSafeArea={!tabbed}
        editorial={!home}
        adjustKeyboardInsets={listing || !!campaign}
        accessory={
          home && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Configurações"
              style={({ pressed }) => [styles.settings, pressed && styles.pressed]}
              onPress={() =>
                router.push({ pathname: '/anunciante/[secao]', params: { secao: 'configuracoes' } })
              }
            >
              <AppIcon name="menu" size={23} color={tokens.colors.textPrimary} />
            </Pressable>
          )
        }
      >
        {!home && merchant?.status === 'suspended' && (
          <CatalogEmpty message="Alterações e publicações estão bloqueadas neste cadastro." />
        )}
        {(section === 'cadastro' || section === 'perfil') && reason && (
          <CatalogEmpty message={reason} />
        )}
        {home ? (
          <MerchantHome merchant={merchant} reason={reason} />
        ) : section === 'configuracoes' ? (
          <>
            {switchMerchant && (
              <CatalogAction
                label="Trocar negócio"
                tone="row"
                onPress={() => {
                  router.replace('/anunciante');
                  switchMerchant();
                }}
              />
            )}
            <CatalogAction
              label="Voltar ao CITYONN"
              icon="home"
              tone="row"
              onPress={() => router.dismissTo('/home')}
            />
            {logout}
          </>
        ) : section === 'cadastro' || section === 'perfil' ? (
          merchant ? (
            <CommercialProfile
              key={merchant.id + (initialStep ?? '')}
              initialStep={initialStep}
              management={section === 'perfil'}
              advertiser={merchant.id}
              onSubmitted={markSubmitted}
            />
          ) : (
            <CreateCommercialDraft onCreate={selectMerchant} />
          )
        ) : section === 'criar' && merchant ? (
          <MerchantCreate />
        ) : section === 'conteudos' && merchant ? (
          <MerchantContentCenter
            key={(initialSituation ?? 'all') + (initialKind ?? 'all')}
            merchant={merchant}
            initialSituation={initialSituation}
            initialKind={initialKind}
          />
        ) : campaign && merchant ? (
          <>
            {saved && <CatalogEmpty message="Rascunho salvo." />}
            <MerchantCampaignScreen
              key={merchant.id + campaign + (content ?? '')}
              merchant={merchant}
              kind={campaign}
              content={content}
            />
          </>
        ) : listing && merchant ? (
          <>
            {saved && <CatalogEmpty message="Rascunho salvo." />}
            <MerchantListingScreen
              merchant={merchant}
              kind={section === 'produto' ? 'product_listing' : 'service_listing'}
              content={content}
            />
          </>
        ) : null}
      </CatalogScreen>
      {tabbed && <MerchantNavigation section={home ? 'dashboard' : section} merchant={merchant} />}
    </>
  );
}

export function isMerchantSection(value: unknown): value is MerchantSection {
  return typeof value === 'string' && Object.hasOwn(sections, value);
}

const styles = StyleSheet.create({
  settings: {
    minWidth: tokens.sizes.touchTarget,
    minHeight: tokens.sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.field,
  },
  pressed: { opacity: tokens.interaction.pressedOpacity },
});
