import { launchImageLibraryAsync } from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { Image, Platform, StyleSheet, Text } from 'react-native';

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
import { MerchantField } from './merchant-fields';
import { useMerchantSession } from './merchant-session';

type Option<T extends string = string> = { id: T; name: string };
type Run = (action: () => Promise<void | false>, success?: string) => void;
const steps = ['Identificação', 'Atuação', 'Unidades', 'Contatos', 'Imagens', 'Revisão'] as const;
type Step = (typeof steps)[number];

function options<T extends string>(labels: Record<T, string>): Option<T>[] {
  return (Object.keys(labels) as T[]).map((id) => ({ id, name: labels[id] }));
}

export function Choice<T extends string>({
  label,
  items,
  value,
  onChange,
  disabled,
}: {
  label: string;
  items: Option<T>[];
  value: T | '';
  onChange: (value: T) => void;
  disabled: boolean;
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
      <Note>Escolha a natureza do anunciante e salve o rascunho para continuar.</Note>
      <Choice
        label="Tipo de anunciante"
        items={options(merchantTypes)}
        value={type}
        onChange={setType}
        disabled={busy}
      />
      <MerchantField
        label="Nome comercial"
        value={name}
        onChangeText={setName}
        maxLength={120}
        editable={!busy}
      />
      {message !== '' && <CatalogEmpty message={message} />}
      <CatalogAction label="Criar rascunho" loading={busy} onPress={() => void start()} />
    </>
  );
}

export function CommercialProfile({
  advertiser,
  onSubmitted,
}: {
  advertiser: string;
  onSubmitted: () => void;
}) {
  const session = useMerchantSession();
  const token = session?.access_token;
  const [dashboard, setDashboard] = useState<Dashboard>();
  const [step, setStep] = useState<Step>('Identificação');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [cities, setCities] = useState<Option[]>([]);
  const [categories, setCategories] = useState<PublicCategoryV1[]>([]);
  const [catalogFailed, setCatalogFailed] = useState(false);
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
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setCatalogFailed(true);
      });
    return () => controller.abort();
  }, []);

  const run: Run = (action, success = 'Dados salvos.') => {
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
        setDashboard(data);
        setChanges(requests);
        setMessage(success);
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
  const readOnly = profile.status === 'suspended';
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
  const reviewProblems = [
    !dashboard.cities.length && 'Adicione uma cidade de atuação.',
    !dashboard.classifications.length && 'Adicione uma categoria.',
    !profile.document_masked && 'Envie o documento na identificação.',
    !dashboard.contacts.some(
      (contact) => contact.is_active && contact.is_public && !contact.location_id,
    ) &&
      !dashboard.locations.some(
        (location) =>
          location.is_active &&
          location.is_address_public &&
          location.location_confirmed_at &&
          scopedCities.some((city) => city.id === location.city_id),
      ) &&
      'Adicione um contato público do perfil ou uma unidade com endereço público confirmado.',
  ].filter((item): item is string => typeof item === 'string');

  return (
    <>
      <SectionTitle compact title={commercialStatuses[profile.status]} />
      {catalogFailed && (
        <CatalogEmpty message="Não foi possível carregar as cidades e categorias. Reabra o cadastro para tentar novamente." />
      )}
      <Choice
        label="Etapa"
        items={steps.map((item) => ({ id: item, name: item }))}
        value={step}
        onChange={(next) => {
          setStep(next);
          setMessage('');
        }}
        disabled={busy}
      />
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
              run={run}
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
          run={run}
        />
      )}
      {step === 'Contatos' && (
        <Contacts dashboard={dashboard} busy={busy} readOnly={readOnly} run={run} />
      )}
      {step === 'Imagens' && (
        <ProfileImages profile={profile} busy={busy} readOnly={readOnly} run={run} />
      )}
      {step === 'Revisão' && (
        <>
          <Note>{profile.display_name + ' · ' + merchantTypes[profile.type]}</Note>
          {profile.description !== '' && <Note>{profile.description}</Note>}
          <Note>{dashboard.cities.map(cityName).join(' · ') || 'Nenhuma cidade selecionada.'}</Note>
          <Note>{classifications.join(' · ') || 'Nenhuma classificação selecionada.'}</Note>
          <Note>{'Documento ' + (profile.document_masked ?? 'a enviar')}</Note>
          <Note>
            {dashboard.locations.filter((item) => item.is_active).length + ' unidade(s) ativa(s)'}
          </Note>
          {dashboard.contacts
            .filter((item) => item.is_public && item.is_active)
            .map((item) => (
              <Note key={item.id}>
                {contactTypes[item.contact_type] + ' · ' + item.contact_value}
              </Note>
            ))}
          {canSubmit && reviewProblems.map((item) => <Note key={item}>{item}</Note>)}
          {canSubmit && (
            <CatalogAction
              label={
                profile.status === 'draft'
                  ? 'Enviar cadastro para análise'
                  : 'Reenviar cadastro para análise'
              }
              loading={busy}
              disabled={reviewProblems.length > 0}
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
      {step !== 'Revisão' && (
        <CatalogAction
          label={'Ir para ' + steps[steps.indexOf(step) + 1].toLowerCase()}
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
}: {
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
            value={description}
            onChangeText={setDescription}
            multiline
            maxLength={4000}
            editable={!busy}
          />
          <CatalogAction
            label={approved ? 'Salvar descrição pública' : 'Salvar identificação'}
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
      <SectionTitle compact title="Identificação documental" />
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
            A conferência do número é estrutural. A titularidade passa pela análise cadastral.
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
            maxLength={18}
            editable={!busy}
            autoCapitalize="characters"
          />
          <CatalogAction
            label={approved ? 'Solicitar alteração documental' : 'Salvar documento'}
            loading={busy}
            disabled={!token || !document.trim() || (!approved && !legal.trim())}
            onPress={() =>
              run(
                async () => {
                  if (!token) return;
                  await storeDocument(token, {
                    ...scope,
                    document_type: documentType,
                    document: document.trim(),
                    ...(approved
                      ? { proposed_type: proposedType === profile.type ? undefined : proposedType }
                      : { legal_name: legal.trim() }),
                  });
                  setDocument('');
                  setLegal('');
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
}: {
  advertiser: string;
  cities: Option[];
  categories: PublicCategoryV1[];
  busy: boolean;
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
        items={categories}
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
        label="Adicionar atuação"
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
}: {
  dashboard: Dashboard;
  cities: Option[];
  busy: boolean;
  readOnly: boolean;
  run: Run;
}) {
  const [selected, setSelected] = useState('');
  const location = dashboard.locations.find(({ id }) => id === selected);
  return (
    <>
      <Choice
        label="Unidade"
        items={[
          { id: '', name: 'Nova unidade' },
          ...dashboard.locations.map((row) => ({ id: row.id, name: row.display_name })),
        ]}
        value={selected}
        onChange={setSelected}
        disabled={busy}
      />
      {readOnly ? (
        dashboard.locations.map((row) => (
          <Note key={row.id}>{row.display_name + (row.street ? ' · ' + row.street : '')}</Note>
        ))
      ) : (
        <LocationEditor
          key={location?.id ?? 'new'}
          row={location}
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
  select,
}: {
  row?: Dashboard['locations'][number];
  cities: Option[];
  advertiser: string;
  busy: boolean;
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
      <Toggle label="Unidade ativa" value={active} change={setActive} disabled={busy} />
      <Toggle
        label="Publicar endereço e localização"
        value={publicAddress}
        change={setPublicAddress}
        disabled={busy}
      />
      <Note>
        Quem atende sem endereço público pode informar apenas a cidade e o nome da unidade.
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
          <MerchantField
            label="Latitude"
            value={latitude}
            onChangeText={setLatitude}
            editable={!busy}
          />
          <MerchantField
            label="Longitude"
            value={longitude}
            onChangeText={setLongitude}
            editable={!busy}
          />
        </>
      )}
      <CatalogAction
        label="Salvar unidade"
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
}: {
  dashboard: Dashboard;
  busy: boolean;
  readOnly: boolean;
  run: Run;
}) {
  const [selected, setSelected] = useState('');
  const row = dashboard.contacts.find(({ id }) => id === selected);
  if (readOnly)
    return (
      <>
        {dashboard.contacts.map((contact) => (
          <Note key={contact.id}>
            {contactTypes[contact.contact_type] + ' · ' + contact.contact_value}
          </Note>
        ))}
      </>
    );
  return (
    <>
      <Choice
        label="Contato"
        items={[
          { id: '', name: 'Novo contato' },
          ...dashboard.contacts.map((item) => ({
            id: item.id,
            name: contactTypes[item.contact_type] + ' · ' + item.contact_value,
          })),
        ]}
        value={selected}
        onChange={setSelected}
        disabled={busy}
      />
      <ContactEditor
        key={row?.id ?? 'new'}
        row={row}
        dashboard={dashboard}
        busy={busy}
        run={run}
        select={setSelected}
      />
    </>
  );
}

function ContactEditor({
  row,
  dashboard,
  busy,
  run,
  select,
}: {
  row?: Dashboard['contacts'][number];
  dashboard: Dashboard;
  busy: boolean;
  run: Run;
  select: (id: string) => void;
}) {
  const [type, setType] = useState(row?.contact_type ?? 'whatsapp');
  const [value, setValue] = useState(row?.contact_value ?? '');
  const [label, setLabel] = useState(row?.label ?? '');
  const [location, setLocation] = useState(row?.location_id ?? '');
  const [active, setActive] = useState(row?.is_active ?? true);
  const [visible, setVisible] = useState(row?.is_public ?? true);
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
        value={value}
        onChangeText={setValue}
        editable={!busy}
        inputMode={
          type === 'phone' || type === 'whatsapp' ? 'tel' : type === 'email' ? 'email' : 'url'
        }
      />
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
      <CatalogAction
        label="Salvar contato"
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
}: {
  profile: Dashboard['profile'];
  busy: boolean;
  readOnly: boolean;
  run: Run;
}) {
  const session = useMerchantSession();
  return (['logo', 'cover'] as const).map((kind) => {
    const title = kind === 'logo' ? 'Logo' : 'Capa';
    const current = profile[kind === 'logo' ? 'logo_media_id' : 'cover_media_id'];
    const uri =
      current && catalogEnv.url
        ? catalogEnv.url + '/functions/v1/commercial-images-v1/private/' + current
        : undefined;
    return (
      <ImageActions
        key={kind + (current ?? '')}
        title={title}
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
  uri,
  media,
  token,
  busy,
  readOnly,
  upload,
  remove,
}: {
  title: string;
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
      {preview && token && catalogEnv.key && !failed ? (
        <Image
          accessibilityLabel={title}
          source={{
            uri: preview,
            headers: { Authorization: 'Bearer ' + token, apikey: catalogEnv.key },
          }}
          style={styles.image}
          resizeMode="contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <Note>
          {failed ? 'Prévia indisponível.' : media ? 'Carregando imagem…' : 'Nenhuma imagem salva.'}
        </Note>
      )}
      {!readOnly && (
        <CatalogAction label={'Escolher imagem · ' + title} loading={busy} onPress={upload} />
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
  note: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  image: {
    width: '100%',
    aspectRatio: 2,
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.field,
  },
});
