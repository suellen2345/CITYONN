import { QueryClientProvider } from '@tanstack/react-query';
import { Redirect, Slot, useRouter } from 'expo-router';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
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
import { MerchantContentCenter, MerchantDashboard } from './merchant-content-screen';
import { MerchantCampaignScreen } from './merchant-campaign-screen';
import { MerchantListingScreen } from './merchant-listing-screen';
import { MerchantField } from './merchant-fields';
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
  const requestKey = JSON.stringify([token, version, selected]);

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
      if (active) setSnapshot({ key: requestKey, authority, merchants, reason });
    }
    void read().catch(() => {
      if (active) setFailed(requestKey);
    });
    return () => {
      active = false;
    };
  }, [requestKey, userId, leaving, selected]);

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
  if (snapshot?.key !== requestKey) return <AreaMessage message="Verificando acesso…" />;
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
      <CatalogScreen title="Escolher anunciante" showBack editorial>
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
      <Slot />
    </Area.Provider>
  );
}

const sections = {
  cadastro: 'Cadastro comercial',
  dashboard: 'Dashboard',
  perfil: 'Perfil comercial',
  conteudos: 'Central de conteúdos',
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
  saved = false,
}: {
  section?: MerchantSection;
  content?: string;
  initialSituation?: 'attention' | 'moderated';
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

  return (
    <CatalogScreen
      title={section ? sections[section] : 'Área do anunciante'}
      subtitle={merchant?.name}
      showBack
      editorial
    >
      {merchant && section !== 'cadastro' && section !== 'perfil' && (
        <SectionTitle compact title={statusLabels[merchant.status]} />
      )}
      {!merchant && !section && (
        <CatalogEmpty message="Sua conta ainda não tem um cadastro comercial." />
      )}
      {merchant?.status === 'in_review' && (
        <CatalogEmpty message="O cadastro foi enviado e está em análise." />
      )}
      {merchant?.status === 'suspended' && (
        <CatalogEmpty message="Este anunciante pode consultar seu cadastro. Alterações e publicações estão bloqueadas." />
      )}
      {reason && <CatalogEmpty message={reason} />}
      {section === 'configuracoes' ? (
        <>
          {switchMerchant && (
            <CatalogAction label="Trocar anunciante" tone="row" onPress={switchMerchant} />
          )}
          {logout}
        </>
      ) : section === 'cadastro' || section === 'perfil' ? (
        merchant ? (
          <CommercialProfile
            key={merchant.id}
            advertiser={merchant.id}
            onSubmitted={markSubmitted}
          />
        ) : (
          <CreateCommercialDraft onCreate={selectMerchant} />
        )
      ) : section === 'dashboard' && merchant ? (
        <MerchantDashboard merchant={merchant} />
      ) : section === 'conteudos' && merchant ? (
        <MerchantContentCenter
          key={initialSituation ?? 'all'}
          merchant={merchant}
          initialSituation={initialSituation}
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
      ) : (
        <>
          {switchMerchant && (
            <CatalogAction label="Trocar anunciante" tone="text" onPress={switchMerchant} />
          )}
          {destinations.map((item) => (
            <CatalogAction
              key={item}
              label={sections[item]}
              tone="row"
              onPress={() =>
                router.push({ pathname: '/anunciante/[secao]', params: { secao: item } })
              }
            />
          ))}
        </>
      )}
    </CatalogScreen>
  );
}

export function isMerchantSection(value: unknown): value is MerchantSection {
  return typeof value === 'string' && Object.hasOwn(sections, value);
}
