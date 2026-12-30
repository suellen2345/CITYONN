import { useQueryClient } from '@tanstack/react-query';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';

import { AppIcon, categoryIconName, type AppIconName } from '@/components/app-icon';
import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { catalogEnv } from '@/config/env';
import { publicRpc } from '@/services/catalog/public-api';
import { listRemoteCities } from '@/services/catalog/remote-catalog';
import type { PublicCategoryV1 } from '@/services/catalog/transport/public-v1';
import { tokens } from '@/theme';

import { validName } from './merchant-auth';
import {
  changeImage,
  commercialRpc,
  commercialSlug,
  commercialStatuses,
  contactTypes,
  loadDashboard,
  loadProfileChanges,
  merchantTypes,
  privateImage,
  storeDocument,
  uuid,
  type Dashboard,
  type MerchantType,
} from './merchant-commercial';
import {
  registrationRequirements,
  registrationSteps as steps,
  type RegistrationStep,
} from './merchant-registration';
import { MerchantField } from './merchant-fields';
import { useMerchantSession } from './merchant-session';

type Option<T extends string = string> = { id: T; name: string; icon?: AppIconName };
type Run = (action: () => Promise<void | false>, success?: string, afterSave?: () => void) => void;

function options<T extends string>(labels: Record<T, string>): Option<T>[] {
  return (Object.keys(labels) as T[]).map((id) => ({ id, name: labels[id] }));
}

export function Choice<T extends string>({
  label,
  items,
  value,
  onChange,
  disabled,
  error,
}: {
  label: string;
  items: Option<T>[];
  value: T | '';
  onChange: (value: T) => void;
  disabled: boolean;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const selected = items.find((item) => item.id === value);
  const matches = items.filter((item) =>
    item.name.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR')),
  );
  return (
    <>
      <CatalogAction
        label={selected ? label + ' · ' + selected.name : label}
        tone="row"
        disabled={disabled}
        accessibilityState={{ expanded: open }}
        onPress={() => {
          setSearch('');
          setOpen(!open);
        }}
      />
      {!!error && (
        <Text accessibilityLiveRegion="polite" style={{ color: tokens.colors.error }}>
          {error}
        </Text>
      )}
      {open && (
        <>
          {items.length > 8 && (
            <MerchantField
              label={'Buscar ' + label.toLowerCase()}
              value={search}
              onChangeText={setSearch}
            />
          )}
          {matches.slice(0, 20).map((item) => (
            <CatalogAction
              key={item.id}
              label={item.name}
              icon={item.icon}
              tone={item.id === value ? 'selected' : 'text'}
              disabled={disabled}
              onPress={() => {
                onChange(item.id);
                setOpen(false);
              }}
            />
          ))}
          {!matches.length && <Note>Nenhuma opção disponível.</Note>}
          {matches.length > 20 && <Note>Use a busca para encontrar mais opções.</Note>}
        </>
      )}
    </>
  );
}

const stepContent = {
  Identificação: [
    'Seu negócio',
    'Escolha como seu negócio aparece e preencha os dados privados de verificação.',
    'store',
  ],
  Atuação: [
    'Onde você atua',
    'Escolha a cidade e a categoria em que clientes podem encontrar seu negócio.',
    'search',
  ],
  Unidades: [
    'Onde você atende',
    'Cadastre seus locais de atendimento ou trabalhe sem endereço público.',
    'home',
  ],
  Contatos: [
    'Como falar com você',
    'Escolha pelo menos um canal público ou confirme um endereço de atendimento. WhatsApp é opcional.',
    'user',
  ],
  Imagens: [
    'Logo e foto de capa',
    'Adicione imagens para ajudar clientes a reconhecer seu negócio.',
    'monitor',
  ],
  Revisão: ['Revisar e enviar', 'Confira os dados salvos antes de enviar para aprovação.', 'info'],
} satisfies Record<RegistrationStep, [string, string, AppIconName]>;

function Note({ children }: { children: string }) {
  return <Text style={styles.note}>{children}</Text>;
}

function Toggle({
  label,
  value,
  change,
  disabled,
}: {
  label: string;
  value: boolean;
  change: (next: boolean) => void;
  disabled: boolean;
}) {
  return (
    <CatalogAction
      label={label}
      tone={value ? 'selected' : 'secondary'}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      disabled={disabled}
      onPress={() => change(!value)}
    />
  );
}

export function CreateCommercialDraft({ onCreate }: { onCreate: (id: string) => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState<MerchantType>('company');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const [suffix] = useState(() => Date.now().toString(36) + Math.random().toString(36).slice(2, 8));

  async function start() {
    if (running.current) return;
    if (!validName(name.trim())) {
      setMessage('Informe um nome comercial de até 120 caracteres.');
      return;
    }
    running.current = true;
    setBusy(true);
    setMessage('');
    try {
      const id = await commercialRpc('advertiser_create_v1', {
        display_name: name.trim(),
        advertiser_type: type,
        slug: commercialSlug(name, suffix),
      });
      if (!uuid(id)) throw Error('Não foi possível abrir o rascunho.');
      onCreate(id);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível criar o rascunho.');
    } finally {
      setBusy(false);
      running.current = false;
    }
  }

  return (
    <>
      <Note>Etapa 1 de 6</Note>
      <SectionTitle title="Seu negócio" />
      <Note>Informe o nome que clientes conhecem e escolha o tipo do seu negócio.</Note>
      <Choice
        label="Tipo de anunciante"
        items={options(merchantTypes)}
        value={type}
        onChange={setType}
        disabled={busy}
      />
      <MerchantField
        label="Nome comercial"
        placeholder="Ex. Padaria Bela Vista"
        value={name}
        onChangeText={setName}
        maxLength={120}
        editable={!busy}
      />
      {message !== '' && <CatalogEmpty message={message} />}
      <CatalogAction label="Salvar e continuar" loading={busy} onPress={() => void start()} />
    </>
  );
}

export function CommercialProfile({
  advertiser,
  onSubmitted,
  initialStep,
  management = false,
}: {
  advertiser: string;
  onSubmitted: () => void;
  initialStep?: RegistrationStep;
  management?: boolean;
}) {
  const session = useMerchantSession();
  const token = session?.access_token;
  const queryClient = useQueryClient();
  const [dashboard, setDashboard] = useState<Dashboard>();
  const [step, setStep] = useState<RegistrationStep | null>(
    initialStep ?? (management ? null : 'Identificação'),
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [cities, setCities] = useState<Option[]>([]);
  const [categories, setCategories] = useState<PublicCategoryV1[]>([]);
  const [catalogState, setCatalogState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [changes, setChanges] = useState<Awaited<ReturnType<typeof loadProfileChanges>>>([]);
  const running = useRef(false);

  useEffect(() => {
    let active = true;
    void Promise.all([loadDashboard(advertiser), loadProfileChanges(advertiser)])
      .then(([data, requests]) => {
        if (active) {
          setDashboard(data);
          setChanges(requests);
        }
      })
      .catch(() => {
        if (active) setMessage('Não foi possível carregar o cadastro. Tente novamente.');
      });
    return () => {
      active = false;
    };
  }, [advertiser]);

  useEffect(() => {
    const controller = new AbortController();
    void Promise.all([
      listRemoteCities(controller.signal),
      publicRpc('get_categories_v1', {}, controller.signal),
    ])
      .then(([items, taxonomy]) => {
        if (!controller.signal.aborted) {
          setCities(items.map((city) => ({ id: city.id, name: city.name + ' · ' + city.state })));
          setCategories(taxonomy?.items ?? []);
          setCatalogState('ready');
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setCatalogState('failed');
      });
    return () => controller.abort();
  }, []);

  const run: Run = (action, success = 'Dados salvos.', afterSave) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setMessage('');
    void (async () => {
      try {
        if ((await action()) === false) return;
        const [data, requests] = await Promise.all([
          loadDashboard(advertiser),
          loadProfileChanges(advertiser),
        ]);
        queryClient.setQueryData(
          ['merchant-content', session?.user.id, advertiser, 'profile'],
          data,
        );
        setDashboard(data);
        setChanges(requests);
        setMessage(success);
        afterSave?.();
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : 'Não foi possível concluir a operação.',
        );
      } finally {
        running.current = false;
        setBusy(false);
      }
    })();
  };

  if (!dashboard) {
    return (
      <>
        <CatalogEmpty message={message || 'Carregando cadastro…'} />
        {message !== '' && (
          <CatalogAction
            label="Tentar novamente"
            loading={busy}
            onPress={() => run(async () => {})}
          />
        )}
      </>
    );
  }

  const { profile } = dashboard;
  const readOnly = profile.status === 'suspended' || profile.status === 'in_review';
  const approved = profile.status === 'approved';
  const scopedCities = cities.filter(({ id }) => dashboard.cities.includes(id));
  const scope = { advertiser_id: advertiser };
  const cityName = (city: string) =>
    cities.find((item) => item.id === city)?.name ?? 'Cidade vinculada';
  const classifications = dashboard.classifications.map(({ category_id, subcategory_id }) => {
    const category = categories.find(({ id }) => id === category_id);
    return (
      category?.subcategories.find(({ id }) => id === subcategory_id)?.name ??
      category?.name ??
      'Classificação vinculada'
    );
  });
  const canSubmit = !approved && !readOnly;
  const requirements = registrationRequirements(dashboard);
  const reviewProblems = (
    catalogState === 'ready'
      ? registrationRequirements({ ...dashboard, cities: scopedCities.map(({ id }) => id) })
      : requirements
  ).filter((item) => !item.complete);
  const progress = requirements.filter((item) => item.complete).length;
  const selectStep = (next: RegistrationStep | null) => {
    setStep(next);
    setMessage('');
  };
  const continueStep = () => {
    if (step && step !== 'Revisão') setStep(steps[steps.indexOf(step) + 1]);
  };
  const saveStep: Run = (action, success) =>
    run(action, success, management ? undefined : continueStep);
  const summaries: Record<RegistrationStep, string[]> = {
    Identificação: [
      profile.display_name + ' · ' + merchantTypes[profile.type],
      profile.description || 'Descrição opcional',
      'Documento privado: ' + (profile.document_masked ?? 'pendente'),
    ],
    Atuação: [
      dashboard.cities.map(cityName).join(' · ') || 'Nenhuma cidade selecionada.',
      classifications.join(' · ') || 'Nenhuma categoria selecionada.',
    ],
    Unidades: dashboard.locations
      .filter((row) => row.is_active)
      .map(
        (row) =>
          row.display_name +
          (row.is_address_public && row.street ? ' · ' + row.street : ' · Sem endereço público'),
      ),
    Contatos: dashboard.contacts
      .filter((row) => row.is_public && row.is_active)
      .map((row) => contactTypes[row.contact_type] + ' · ' + row.contact_value),
    Imagens: [
      profile.logo_media_id ? 'Logo salva' : 'Sem logo',
      profile.cover_media_id ? 'Capa salva' : 'Sem capa',
    ],
    Revisão: [],
  };

  return (
    <>
      {management ? (
        <>
          <View style={styles.panel}>
            <AppIcon name="store" color={tokens.colors.accentText} />
            <SectionTitle compact title={profile.display_name} />
            <Note>{merchantTypes[profile.type] + ' · ' + commercialStatuses[profile.status]}</Note>
            {readOnly && (
              <Note>Consulta disponível. As alterações estão bloqueadas nesta situação.</Note>
            )}
            {approved && <Note>Você está vendo a versão aprovada do negócio.</Note>}
            {approved && !step && (
              <Note>
                Descrição, contatos, unidades e imagens são atualizados ao salvar. Mudanças de nome
                ou documento passam por análise.
              </Note>
            )}
          </View>
          {step && (
            <CatalogAction
              label="Visão geral do perfil"
              tone="text"
              onPress={() => selectStep(null)}
              disabled={busy}
            />
          )}
        </>
      ) : (
        <>
          <Note>
            {'Etapa ' +
              (steps.indexOf(step ?? 'Identificação') + 1) +
              ' de ' +
              steps.length +
              ' · ' +
              commercialStatuses[profile.status]}
          </Note>
          <View
            style={styles.progress}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: requirements.length, now: progress }}
          >
            {requirements.map((item) => (
              <View
                key={item.label}
                style={[styles.segment, item.complete && styles.segmentComplete]}
              />
            ))}
          </View>
          <Note>
            {progress + ' de ' + requirements.length + ' requisitos preenchidos e salvos'}
          </Note>
          <Choice
            label="Ir para etapa"
            items={steps.map((item) => ({
              id: item,
              name: stepContent[item][0],
              icon: stepContent[item][2],
            }))}
            value={step ?? ''}
            onChange={selectStep}
            disabled={busy}
          />
        </>
      )}
      {step && (
        <View style={styles.heading}>
          <SectionTitle title={stepContent[step][0]} />
          <Note>{stepContent[step][1]}</Note>
        </View>
      )}
      {catalogState === 'failed' && (
        <CatalogEmpty message="Não foi possível carregar as opções de cidade e categoria. Reabra esta tela para tentar novamente." />
      )}
      {management && !step && (
        <>
          {(profile.logo_media_id || profile.cover_media_id) && (
            <ProfileImages profile={profile} busy={busy} readOnly run={run} overview />
          )}
          {steps
            .filter((item) => item !== 'Revisão')
            .map((item) => (
              <CatalogAction
                key={item}
                label={
                  {
                    Identificação: 'Informações e documentos',
                    Atuação: 'Atuação',
                    Unidades: 'Unidades',
                    Contatos: 'Contatos',
                    Imagens: 'Imagens',
                  }[item]
                }
                icon={stepContent[item][2]}
                tone="row"
                onPress={() => selectStep(item)}
                disabled={busy}
              />
            ))}
        </>
      )}
      {message !== '' && (
        <Text accessibilityLiveRegion="polite" style={styles.note}>
          {message}
        </Text>
      )}
      {step === 'Identificação' && (
        <Identification
          key={profile.id}
          profile={profile}
          token={token}
          busy={busy}
          readOnly={readOnly}
          run={run}
          saveStep={saveStep}
          guided={!management}
        />
      )}
      {step === 'Atuação' && (
        <>
          <Note>
            {scopedCities.map(({ name }) => name).join(' · ') || 'Nenhuma cidade selecionada.'}
          </Note>
          <Note>{classifications.join(' · ') || 'Nenhuma classificação selecionada.'}</Note>
          {canSubmit && (
            <Coverage
              cities={cities}
              categories={categories}
              advertiser={advertiser}
              busy={busy}
              run={saveStep}
              guided={!management}
            />
          )}
        </>
      )}
      {step === 'Atuação' && canSubmit && (
        <>
          {dashboard.cities.map((city) => (
            <CatalogAction
              key={city}
              label={'Remover cidade · ' + cityName(city)}
              tone="text"
              disabled={busy}
              onPress={() =>
                run(async () => {
                  await commercialRpc('advertiser_remove_registration_scope_v1', {
                    ...scope,
                    city_id: city,
                  });
                }, 'Cidade removida.')
              }
            />
          ))}
          {dashboard.classifications.map((item, index) => (
            <CatalogAction
              key={item.category_id + (item.subcategory_id ?? '')}
              label={'Remover classificação · ' + classifications[index]}
              tone="text"
              disabled={busy}
              onPress={() =>
                run(async () => {
                  await commercialRpc('advertiser_remove_registration_scope_v1', {
                    ...scope,
                    ...item,
                  });
                }, 'Classificação removida.')
              }
            />
          ))}
        </>
      )}
      {step === 'Unidades' && (
        <Locations
          dashboard={dashboard}
          cities={cities}
          busy={busy}
          readOnly={readOnly}
          run={saveStep}
          guided={!management}
        />
      )}
      {step === 'Contatos' && (
        <Contacts
          dashboard={dashboard}
          busy={busy}
          readOnly={readOnly}
          run={saveStep}
          guided={!management}
        />
      )}
      {step === 'Imagens' && (
        <ProfileImages profile={profile} busy={busy} readOnly={readOnly} run={run} />
      )}
      {step === 'Revisão' && (
        <>
          {steps
            .filter((item) => item !== 'Revisão')
            .map((item) => (
              <View key={item} style={styles.panel}>
                <SectionTitle compact title={stepContent[item][0]} />
                {(summaries[item].length ? summaries[item] : ['Nenhum item salvo.']).map(
                  (line, index) => (
                    <Note key={index}>{line}</Note>
                  ),
                )}
                {reviewProblems
                  .filter((problem) => problem.step === item)
                  .map((problem) => (
                    <CatalogEmpty key={problem.label} message={problem.message} />
                  ))}
                <CatalogAction
                  label={(readOnly ? 'Ver · ' : 'Revisar · ') + stepContent[item][0]}
                  tone="row"
                  icon={stepContent[item][2]}
                  disabled={busy}
                  onPress={() => selectStep(item)}
                />
              </View>
            ))}
          {canSubmit && (
            <Note>
              O CITYONN analisa o cadastro antes de publicar seu perfil. Você pode acompanhar a
              situação em Meu negócio.
            </Note>
          )}
          {canSubmit && (
            <CatalogAction
              label={
                profile.status === 'draft'
                  ? 'Enviar para aprovação'
                  : 'Reenviar cadastro para análise'
              }
              loading={busy}
              disabled={reviewProblems.length > 0 || catalogState !== 'ready'}
              onPress={() =>
                run(async () => {
                  await commercialRpc('advertiser_submit_review_v1', scope);
                  onSubmitted();
                }, 'Cadastro enviado para análise.')
              }
            />
          )}
          <CatalogAction
            label="Atualizar situação"
            tone="secondary"
            loading={busy}
            onPress={() => run(async () => {})}
          />
        </>
      )}
      {(step === 'Revisão' || (management && !step)) && (
        <>
          {changes.length > 0 && <SectionTitle compact title="Alterações críticas" />}
          {changes.map((item) => (
            <Note key={item.id}>
              {([item.name, item.document].filter(Boolean).join(' · ') || 'Alteração comercial') +
                ' · ' +
                {
                  pending: 'Em análise',
                  approved: 'Aprovada',
                  rejected: 'Indeferida',
                  withdrawn: 'Retirada',
                }[item.status]}
            </Note>
          ))}
        </>
      )}
      {!management && step && step !== 'Revisão' && (
        <CatalogAction
          label={
            readOnly
              ? 'Próxima etapa'
              : step === 'Imagens'
                ? 'Continuar para revisão'
                : 'Continuar com dados salvos'
          }
          tone="secondary"
          disabled={busy}
          onPress={() => {
            setStep(steps[steps.indexOf(step) + 1]);
            setMessage('');
          }}
        />
      )}
    </>
  );
}

function Identification({
  profile,
  token,
  busy,
  readOnly,
  run,
  saveStep,
  guided,
}: {
  saveStep: Run;
  guided: boolean;
  profile: Dashboard['profile'];
  token?: string;
  busy: boolean;
  readOnly: boolean;
  run: Run;
}) {
  const approved = profile.status === 'approved';
  const [name, setName] = useState(profile.display_name);
  const [description, setDescription] = useState(profile.description);
  const [legal, setLegal] = useState('');
  const [document, setDocument] = useState('');
  const [proposedType, setProposedType] = useState(profile.type);
  const [organizerDocument, setOrganizerDocument] = useState<'cpf' | 'cnpj'>('cpf');
  const documentType =
    proposedType === 'company' ? 'cnpj' : proposedType === 'autonomous' ? 'cpf' : organizerDocument;
  const scope = { advertiser_id: profile.id };
  return (
    <>
      <SectionTitle compact title="Informações públicas" />
      <Note>{merchantTypes[profile.type]}</Note>
      {readOnly ? (
        <Note>{profile.display_name}</Note>
      ) : (
        <>
          <MerchantField
            label={approved ? 'Novo nome comercial' : 'Nome comercial'}
            value={name}
            editable={!busy}
            maxLength={120}
            onChangeText={setName}
          />
          {approved && (
            <>
              <Note>O nome aprovado continua público enquanto o pedido está em análise.</Note>
              <CatalogAction
                label="Solicitar alteração de nome"
                tone="secondary"
                disabled={busy || name.trim() === profile.display_name}
                onPress={() =>
                  run(async () => {
                    if (!validName(name.trim())) throw Error('Confira o nome comercial.');
                    await commercialRpc('advertiser_request_profile_change_v1', {
                      ...scope,
                      display_name: name.trim(),
                    });
                  }, 'Solicitação de nome enviada para análise.')
                }
              />
            </>
          )}
        </>
      )}
      {readOnly ? (
        <Note>{profile.description}</Note>
      ) : (
        <>
          <MerchantField
            label="Descrição pública"
            placeholder="Ex. Pães artesanais e bolos por encomenda."
            value={description}
            onChangeText={setDescription}
            multiline
            maxLength={4000}
            editable={!busy}
          />
          <CatalogAction
            label={approved ? 'Salvar descrição pública' : 'Salvar informações públicas'}
            loading={busy}
            onPress={() =>
              run(async () => {
                if (!approved && !validName(name.trim())) throw Error('Confira o nome comercial.');
                await commercialRpc('advertiser_update_profile_v1', {
                  ...scope,
                  description,
                  ...(approved ? {} : { display_name: name.trim() }),
                });
              })
            }
          />
        </>
      )}
      <SectionTitle compact title="Documentos privados" />
      {profile.document_masked && (
        <Note>
          {profile.document_masked +
            ' · ' +
            (profile.verification_status === 'verified'
              ? 'Verificado'
              : profile.verification_status === 'rejected'
                ? 'Indeferido'
                : 'Aguardando verificação')}
        </Note>
      )}
      {!readOnly && (approved || profile.verification_status !== 'verified') && (
        <>
          <Note>
            O documento é usado na verificação do cadastro. Clientes não veem esse número.
          </Note>
          {approved ? (
            <Choice
              label="Tipo de anunciante proposto"
              items={options(merchantTypes)}
              value={proposedType}
              onChange={(value) => {
                setProposedType(value);
                setDocument('');
              }}
              disabled={busy}
            />
          ) : (
            <MerchantField
              label={documentType === 'cnpj' ? 'Razão social' : 'Nome civil completo'}
              value={legal}
              onChangeText={setLegal}
              editable={!busy}
              maxLength={160}
            />
          )}
          {proposedType === 'organizer' && (
            <Choice
              label="Tipo de documento"
              items={options({ cpf: 'CPF', cnpj: 'CNPJ' })}
              value={organizerDocument}
              onChange={(value) => {
                setOrganizerDocument(value);
                setDocument('');
              }}
              disabled={busy}
            />
          )}
          <MerchantField
            label={documentType.toUpperCase()}
            value={document}
            onChangeText={setDocument}
            autoComplete="off"
            textContentType="none"
            secureTextEntry
            keyboardType="number-pad"
            maxLength={18}
            editable={!busy}
            autoCapitalize="characters"
          />
          <CatalogAction
            label={
              approved
                ? 'Solicitar alteração documental'
                : guided
                  ? 'Salvar e continuar'
                  : 'Salvar documento'
            }
            loading={busy}
            disabled={!token || !document.trim() || (!approved && !legal.trim())}
            onPress={() =>
              saveStep(
                async () => {
                  if (!token) return;
                  if (!approved && !validName(name.trim()))
                    throw Error('Confira o nome comercial.');
                  const enteredDocument = document.trim();
                  setDocument('');
                  await storeDocument(token, {
                    ...scope,
                    document_type: documentType,
                    document: enteredDocument,
                    ...(approved
                      ? { proposed_type: proposedType === profile.type ? undefined : proposedType }
                      : { legal_name: legal.trim() }),
                  });
                  setDocument('');
                  setLegal('');
                  if (
                    !approved &&
                    (name.trim() !== profile.display_name || description !== profile.description)
                  ) {
                    await commercialRpc('advertiser_update_profile_v1', {
                      ...scope,
                      display_name: name.trim(),
                      description,
                    });
                  }
                },
                approved ? 'Solicitação documental enviada para análise.' : 'Documento salvo.',
              )
            }
          />
        </>
      )}
    </>
  );
}

function Coverage({
  advertiser,
  cities,
  categories,
  busy,
  run,
  guided,
}: {
  advertiser: string;
  cities: Option[];
  categories: PublicCategoryV1[];
  busy: boolean;
  guided: boolean;
  run: Run;
}) {
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [sub, setSub] = useState('');
  const subs = categories.find(({ id }) => id === category)?.subcategories ?? [];
  return (
    <>
      <Choice
        label="Cidade de atuação"
        items={cities}
        value={city}
        onChange={setCity}
        disabled={busy}
      />
      <Choice
        label="Categoria"
        items={categories.map((item) => ({ ...item, icon: categoryIconName(item.icon_key) }))}
        value={category}
        onChange={(value) => {
          setCategory(value);
          setSub('');
        }}
        disabled={busy}
      />
      {subs.length > 0 && (
        <Choice
          label="Subcategoria"
          items={[{ id: '', name: 'Sem subcategoria' }, ...subs]}
          value={sub}
          onChange={setSub}
          disabled={busy}
        />
      )}
      <CatalogAction
        label={guided ? 'Salvar e continuar' : 'Adicionar atuação'}
        loading={busy}
        disabled={!city || !category}
        onPress={() =>
          run(async () => {
            await commercialRpc('advertiser_prepare_registration_v1', {
              advertiser_id: advertiser,
              city_id: city,
              category_id: category,
              subcategory_id: sub || null,
            });
          })
        }
      />
    </>
  );
}

function Locations({
  dashboard,
  cities,
  busy,
  readOnly,
  run,
  guided,
}: {
  dashboard: Dashboard;
  cities: Option[];
  busy: boolean;
  readOnly: boolean;
  guided: boolean;
  run: Run;
}) {
  const [selected, setSelected] = useState('');
  const location = dashboard.locations.find(({ id }) => id === selected);
  return (
    <>
      {!dashboard.locations.length && <Note>Nenhuma unidade cadastrada.</Note>}
      {dashboard.locations.map((row) => (
        <View key={row.id} style={styles.panel}>
          <Note>
            {row.display_name +
              (row.is_address_public ? ' · Endereço público' : ' · Sem endereço público') +
              (row.is_active ? '' : ' · Inativa')}
          </Note>
          {!readOnly && (
            <CatalogAction
              label={'Editar · ' + row.display_name}
              tone="row"
              disabled={busy}
              onPress={() => setSelected(row.id)}
            />
          )}
        </View>
      ))}
      {!readOnly && (
        <CatalogAction
          label="Adicionar unidade"
          icon="map-pin"
          tone="secondary"
          disabled={busy}
          onPress={() => setSelected('new')}
        />
      )}
      {!readOnly && selected !== '' && (
        <LocationEditor
          key={location?.id ?? 'new'}
          row={location}
          guided={guided}
          cities={cities}
          advertiser={dashboard.profile.id}
          busy={busy}
          run={run}
          select={setSelected}
        />
      )}
    </>
  );
}

function LocationEditor({
  row,
  cities,
  advertiser,
  busy,
  run,
  guided,
  select,
}: {
  row?: Dashboard['locations'][number];
  cities: Option[];
  advertiser: string;
  busy: boolean;
  guided: boolean;
  run: Run;
  select: (id: string) => void;
}) {
  const [city, setCity] = useState(row?.city_id ?? '');
  const [name, setName] = useState(row?.display_name ?? '');
  const [active, setActive] = useState(row?.is_active ?? true);
  const [publicAddress, setPublicAddress] = useState(row?.is_address_public ?? false);
  const [street, setStreet] = useState(row?.street ?? '');
  const [number, setNumber] = useState(row?.street_number ?? '');
  const [complement, setComplement] = useState(row?.complement ?? '');
  const [neighborhood, setNeighborhood] = useState(row?.neighborhood ?? '');
  const [postal, setPostal] = useState(row?.postal_code ?? '');
  const [latitude, setLatitude] = useState(row?.latitude?.toString() ?? '');
  const [longitude, setLongitude] = useState(row?.longitude?.toString() ?? '');

  return (
    <>
      <Choice
        label="Cidade da unidade"
        items={cities}
        value={city}
        onChange={setCity}
        disabled={busy || Boolean(row)}
      />
      <MerchantField
        label="Nome da unidade"
        value={name}
        onChangeText={setName}
        editable={!busy}
        maxLength={120}
      />
      {row && <Toggle label="Unidade ativa" value={active} change={setActive} disabled={busy} />}
      {row && !active && <Note>Salve para retirar esta unidade do atendimento.</Note>}
      <Toggle
        label="Atendo neste endereço e quero exibi-lo"
        value={publicAddress}
        change={setPublicAddress}
        disabled={busy}
      />
      <Note>
        Use um endereço público para receber clientes. Para atendimento remoto ou em domicílio,
        informe apenas a cidade e o nome da unidade.
      </Note>
      {publicAddress && (
        <>
          <MerchantField label="Rua" value={street} onChangeText={setStreet} editable={!busy} />
          <MerchantField label="Número" value={number} onChangeText={setNumber} editable={!busy} />
          <MerchantField
            label="Complemento"
            value={complement}
            onChangeText={setComplement}
            editable={!busy}
          />
          <MerchantField
            label="Bairro"
            value={neighborhood}
            onChangeText={setNeighborhood}
            editable={!busy}
          />
          <MerchantField label="CEP" value={postal} onChangeText={setPostal} editable={!busy} />
          <Note>
            O ponto no mapa ajuda clientes a chegar à unidade. Informe as coordenadas do endereço
            comercial.
          </Note>
          <MerchantField
            inputMode="decimal"
            label="Latitude"
            value={latitude}
            onChangeText={setLatitude}
            editable={!busy}
          />
          <MerchantField
            inputMode="decimal"
            label="Longitude"
            value={longitude}
            onChangeText={setLongitude}
            editable={!busy}
          />
        </>
      )}
      <CatalogAction
        label={guided ? 'Salvar e continuar' : 'Salvar unidade'}
        loading={busy}
        disabled={!city || !name.trim()}
        onPress={() =>
          run(async () => {
            const lat = Number(latitude.trim().replace(',', '.'));
            const lng = Number(longitude.trim().replace(',', '.'));
            if (
              publicAddress &&
              (!street.trim() ||
                !latitude.trim() ||
                !longitude.trim() ||
                !Number.isFinite(lat) ||
                !Number.isFinite(lng) ||
                Math.abs(lat) > 90 ||
                Math.abs(lng) > 180)
            ) {
              throw Error('Confira a rua, latitude e longitude para publicar o endereço.');
            }
            const result = await commercialRpc('advertiser_save_location_v1', {
              advertiser_id: advertiser,
              location_id: row?.id ?? null,
              city_id: city,
              display_name: name.trim(),
              is_active: active,
              is_address_public: publicAddress,
              street: publicAddress ? street.trim() : null,
              street_number: publicAddress ? number.trim() || null : null,
              complement: publicAddress ? complement.trim() || null : null,
              neighborhood: publicAddress ? neighborhood.trim() || null : null,
              postal_code: publicAddress ? postal.trim() || null : null,
              latitude: publicAddress ? lat : null,
              longitude: publicAddress ? lng : null,
            });
            if (!uuid(result)) throw Error('Resposta de unidade inválida.');
            select(result);
          })
        }
      />
    </>
  );
}

function Contacts({
  dashboard,
  busy,
  readOnly,
  run,
  guided,
}: {
  dashboard: Dashboard;
  busy: boolean;
  readOnly: boolean;
  guided: boolean;
  run: Run;
}) {
  const [selected, setSelected] = useState('');
  const row = dashboard.contacts.find(({ id }) => id === selected);
  return (
    <>
      {!dashboard.contacts.length && <Note>Nenhum contato cadastrado.</Note>}
      {dashboard.contacts.map((contact) => (
        <View key={contact.id} style={styles.panel}>
          <Note>{contactTypes[contact.contact_type] + ' · ' + contact.contact_value}</Note>
          <Note>
            {(contact.is_public ? 'Público' : 'Privado') + (contact.is_active ? '' : ' · Inativo')}
          </Note>
          {!readOnly && (
            <CatalogAction
              label={'Editar · ' + contactTypes[contact.contact_type]}
              tone="row"
              disabled={busy}
              onPress={() => setSelected(contact.id)}
            />
          )}
        </View>
      ))}
      {!readOnly && (
        <CatalogAction
          label="Adicionar contato"
          tone="secondary"
          disabled={busy}
          onPress={() => setSelected('new')}
        />
      )}
      {!readOnly && selected !== '' && (
        <ContactEditor
          key={row?.id ?? 'new'}
          row={row}
          dashboard={dashboard}
          busy={busy}
          run={run}
          guided={guided}
          select={setSelected}
        />
      )}
    </>
  );
}

function ContactEditor({
  row,
  dashboard,
  busy,
  run,
  guided,
  select,
}: {
  row?: Dashboard['contacts'][number];
  dashboard: Dashboard;
  busy: boolean;
  guided: boolean;
  run: Run;
  select: (id: string) => void;
}) {
  const [type, setType] = useState(row?.contact_type ?? 'phone');
  const [value, setValue] = useState(row?.contact_value ?? '');
  const [label, setLabel] = useState(row?.label ?? '');
  const [location, setLocation] = useState(row?.location_id ?? '');
  const [active, setActive] = useState(row?.is_active ?? true);
  const [visible, setVisible] = useState(row?.is_public ?? true);
  const [advanced, setAdvanced] = useState(false);
  return (
    <>
      <Choice
        label="Canal"
        items={options(contactTypes)}
        value={type}
        onChange={setType}
        disabled={busy}
      />
      <MerchantField
        label={contactTypes[type]}
        placeholder={type === 'phone' || type === 'whatsapp' ? '(35) 99999-0000' : undefined}
        value={value}
        onChangeText={setValue}
        editable={!busy}
        inputMode={
          type === 'phone' || type === 'whatsapp' ? 'tel' : type === 'email' ? 'email' : 'url'
        }
      />
      <CatalogAction
        label="Opções do contato"
        tone="text"
        accessibilityState={{ expanded: advanced }}
        disabled={busy}
        onPress={() => setAdvanced(!advanced)}
      />
      {advanced && (
        <>
          <MerchantField
            label="Rótulo (opcional)"
            value={label}
            onChangeText={setLabel}
            editable={!busy}
          />
          <Choice
            label="Vínculo do contato"
            items={[
              { id: '', name: 'Perfil comercial' },
              ...dashboard.locations
                .filter((item) => item.is_active || item.id === location)
                .map((item) => ({ id: item.id, name: item.display_name })),
            ]}
            value={location}
            onChange={setLocation}
            disabled={busy}
          />
          <Toggle label="Contato ativo" value={active} change={setActive} disabled={busy} />
          <Toggle
            label="Exibir contato no perfil público"
            value={visible}
            change={setVisible}
            disabled={busy}
          />
        </>
      )}
      {row && !active && <Note>Salve para retirar este canal de atendimento.</Note>}
      <CatalogAction
        label={guided ? 'Salvar e continuar' : 'Salvar contato'}
        loading={busy}
        disabled={!value.trim()}
        onPress={() =>
          run(async () => {
            const result = await commercialRpc('advertiser_save_contact_v1', {
              advertiser_id: dashboard.profile.id,
              contact_id: row?.id ?? null,
              contact_type: type,
              contact_value: value.trim(),
              label: label.trim() || null,
              location_id: location || null,
              is_active: active,
              is_public: visible,
            });
            if (!uuid(result)) throw Error('Resposta de contato inválida.');
            select(result);
          })
        }
      />
    </>
  );
}

function ProfileImages({
  profile,
  busy,
  readOnly,
  run,
  overview = false,
}: {
  overview?: boolean;
  profile: Dashboard['profile'];
  busy: boolean;
  readOnly: boolean;
  run: Run;
}) {
  const session = useMerchantSession();
  return (['logo', 'cover'] as const).map((kind) => {
    const title = kind === 'logo' ? 'Logo' : 'Capa';
    const current = profile[kind === 'logo' ? 'logo_media_id' : 'cover_media_id'];
    if (overview && !current) return null;
    const uri =
      current && catalogEnv.url
        ? catalogEnv.url + '/functions/v1/commercial-images-v1/private/' + current
        : undefined;
    return (
      <ImageActions
        key={kind + (current ?? '')}
        title={title}
        profileMedia={kind}
        hint={
          !overview
            ? kind === 'logo'
              ? 'Identifica seu negócio no perfil e nas listas.'
              : 'Aparece no topo do perfil público.'
            : undefined
        }
        uri={uri}
        media={current}
        token={session?.access_token}
        busy={busy}
        readOnly={readOnly}
        upload={() =>
          run(async () => {
            const picked = await launchImageLibraryAsync({ mediaTypes: ['images'], base64: true });
            if (picked.canceled) return false;
            const asset = picked.assets[0];
            if (!asset?.base64) throw Error('Não foi possível ler a imagem selecionada.');
            if (asset.base64.length > 6666668) throw Error('Escolha uma imagem de até 5 MB.');
            const bytes = Uint8Array.from(atob(asset.base64), (character) =>
              character.charCodeAt(0),
            );
            await changeImage(profile.id, kind, current, bytes.buffer);
          }, 'Imagem salva.')
        }
        remove={
          current
            ? () =>
                run(() => changeImage(profile.id, kind, current), title + ' removida do perfil.')
            : undefined
        }
      />
    );
  });
}

export function ImageActions({
  title,
  hint,
  profileMedia,
  uri,
  media,
  token,
  busy,
  readOnly,
  upload,
  remove,
}: {
  title: string;
  hint?: string;
  profileMedia?: 'logo' | 'cover';
  uri?: string;
  media: string | null;
  token?: string;
  busy: boolean;
  readOnly: boolean;
  upload: () => void;
  remove?: () => void;
}) {
  const [webImage, setWebImage] = useState<{ media: string; url: string }>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'web' || !media || !token) return;
    const controller = new AbortController();
    let url: string | undefined;
    void privateImage(token, media, controller.signal)
      .then((blob) => {
        if (!controller.signal.aborted) {
          url = URL.createObjectURL(blob);
          setWebImage({ media, url });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [media, token]);
  const preview =
    Platform.OS === 'web' ? (webImage?.media === media ? webImage.url : undefined) : uri;
  return (
    <>
      <SectionTitle compact title={title} />
      {hint && <Note>{hint}</Note>}
      {preview && token && catalogEnv.key && !failed ? (
        <Image
          accessibilityLabel={title}
          source={{
            uri: preview,
            headers: { Authorization: 'Bearer ' + token, apikey: catalogEnv.key },
          }}
          style={[styles.image, profileMedia === 'logo' && styles.logoImage]}
          resizeMode="contain"
          onError={() => setFailed(true)}
        />
      ) : profileMedia ? (
        <View style={styles.mediaPlaceholder}>
          <AppIcon name="monitor" color={tokens.colors.textMuted} />
          <Note>
            {failed
              ? 'Prévia indisponível.'
              : media
                ? 'Carregando imagem…'
                : 'Nenhuma imagem salva.'}
          </Note>
        </View>
      ) : (
        <Note>
          {failed ? 'Prévia indisponível.' : media ? 'Carregando imagem…' : 'Nenhuma imagem salva.'}
        </Note>
      )}
      {!readOnly && (
        <CatalogAction
          label={(profileMedia && media ? 'Substituir imagem · ' : 'Escolher imagem · ') + title}
          loading={busy}
          onPress={upload}
        />
      )}
      {!readOnly && remove && (
        <CatalogAction
          label={'Remover imagem · ' + title}
          tone="secondary"
          disabled={busy}
          onPress={remove}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  heading: { gap: tokens.spacing.sm },
  progress: { flexDirection: 'row', gap: tokens.spacing.xs },
  segment: {
    flex: 1,
    height: tokens.spacing.xs,
    borderRadius: tokens.radii.field,
    backgroundColor: tokens.colors.border,
  },
  segmentComplete: { backgroundColor: tokens.colors.primary },
  panel: {
    gap: tokens.spacing.sm,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.card,
    padding: tokens.spacing.md,
  },
  mediaPlaceholder: {
    gap: tokens.spacing.sm,
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.field,
    padding: tokens.spacing.lg,
    alignItems: 'center',
  },
  note: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  logoImage: { width: 96, aspectRatio: 1 },
  image: {
    width: '100%',
    aspectRatio: 2,
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.field,
  },
});
