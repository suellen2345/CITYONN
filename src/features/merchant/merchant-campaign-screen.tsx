import { useQuery } from '@tanstack/react-query';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { catalogEnv } from '@/config/env';
import { publicRpc } from '@/services/catalog/public-api';
import { listRemoteCities } from '@/services/catalog/remote-catalog';

import type { Merchant } from './merchant-authority';
import {
  admissionTypes,
  benefitTypes,
  formatCampaignTime,
  loadCampaign,
  loadPromotionTargets,
  parseCampaignTime,
  type Campaign,
  type CampaignKind,
} from './merchant-campaign';
import { changeImage, commercialRpc, id, loadDashboard } from './merchant-commercial';
import { Choice, ImageActions } from './merchant-commercial-screen';
import {
  changeContentState,
  formatEditablePrice,
  loadListing,
  parsePrice,
  situationLabels,
} from './merchant-content';
import { QueryError, useContentCache } from './merchant-content-screen';
import { MerchantField, MerchantMoneyField } from './merchant-fields';
import { PublicationDateField } from './merchant-publication-date';
import {
  PublicationPreview,
  PublicationSection,
  PublicationsBack,
  usePublicationChanges,
} from './merchant-publication-form';
import { PublicationChips, publicationPrice } from './merchant-publication-ui';
import { submitCorrection } from './merchant-moderation';
import { PublicationHistory } from './merchant-moderation-screen';
import { useMerchantSession } from './merchant-session';

async function loadOptions(advertiser: string) {
  const [account, cities, taxonomy] = await Promise.all([
    loadDashboard(advertiser),
    listRemoteCities(),
    publicRpc('get_categories_v1', {}),
  ]);
  return {
    account,
    cities: cities.filter((city) => account.cities.includes(city.id)),
    categories: taxonomy?.items ?? [],
  };
}

export function MerchantCampaignScreen({
  merchant,
  kind,
  content,
}: {
  merchant: Merchant;
  kind: CampaignKind;
  content?: string;
}) {
  const { key } = useContentCache(merchant);
  const campaign = useQuery({
    queryKey: [...key, 'campaign', kind, content],
    queryFn: () => (content ? loadCampaign(merchant.id, kind, content) : Promise.resolve(null)),
    refetchOnWindowFocus: false,
  });
  const options = useQuery({
    queryKey: [...key, 'listing-options'],
    queryFn: () => loadOptions(merchant.id),
  });
  const [message, setMessage] = useState('');
  if (campaign.isPending || options.isPending)
    return <CatalogEmpty message="Carregando formulário…" />;
  if (campaign.isError || options.isError)
    return (
      <QueryError
        retry={() => {
          void campaign.refetch();
          void options.refetch();
        }}
      />
    );
  return (
    <CampaignForm
      key={campaign.data?.updatedAt ?? 'new'}
      merchant={merchant}
      kind={kind}
      campaign={campaign.data}
      options={options.data}
      message={message}
      setMessage={setMessage}
    />
  );
}

type Options = Awaited<ReturnType<typeof loadOptions>>;
type Target = Awaited<ReturnType<typeof loadPromotionTargets>>[number];

const benefitNames = ['Desconto em %', 'Desconto em reais', 'Outro benefício'];
const benefitIcons = ['percent', 'ticket', 'sparkles'] as const;
const admissionNames = ['Gratuito', 'Pago', 'Não informado'];

function CampaignForm({
  merchant,
  kind,
  campaign,
  options,
  message,
  setMessage,
}: {
  merchant: Merchant;
  kind: CampaignKind;
  campaign: Campaign | null;
  options: Options;
  message: string;
  setMessage: (text: string) => void;
}) {
  const router = useRouter();
  const session = useMerchantSession();
  const { key, refresh } = useContentCache(merchant);
  const { account, cities, categories } = options;
  const [city, setCity] = useState(campaign?.city ?? (cities.length === 1 ? cities[0].id : ''));
  const timezone = cities.find((item) => item.id === city)?.timezone;
  const [title, setTitle] = useState(campaign?.title ?? '');
  const [starts, setStarts] = useState(
    campaign && timezone ? formatCampaignTime(campaign.starts, timezone) : '',
  );
  const [ends, setEnds] = useState(
    campaign && timezone ? formatCampaignTime(campaign.ends, timezone) : '',
  );
  const [conditions, setConditions] = useState(campaign?.conditions ?? '');
  const [category, setCategory] = useState(campaign?.classifications[0]?.category ?? '');
  const [subcategory, setSubcategory] = useState(campaign?.classifications[0]?.subcategory ?? '');
  const [target, setTarget] = useState<Pick<Target, 'id' | 'kind'> | null>(
    campaign?.promotion ? { id: campaign.promotion.target, kind: campaign.promotion.kind } : null,
  );
  const [price, setPrice] = useState(
    formatEditablePrice(campaign?.promotion?.price ?? campaign?.event?.price),
  );
  const [benefit, setBenefit] = useState(campaign?.coupon?.type ?? 'percentage');
  const [benefitValue, setBenefitValue] = useState(
    campaign?.coupon?.type === 'fixed'
      ? formatEditablePrice(campaign.coupon.value)
      : String(campaign?.coupon?.value ?? ''),
  );
  const [description, setDescription] = useState(
    campaign?.coupon?.description ?? campaign?.event?.description ?? '',
  );
  const [code, setCode] = useState(campaign?.coupon?.code ?? '');
  const [admission, setAdmission] = useState(campaign?.event?.type ?? 'unknown');
  const [location, setLocation] = useState(campaign?.event?.location ?? '');
  const [venue, setVenue] = useState(campaign?.event?.venue ?? '');
  const [address, setAddress] = useState(campaign?.event?.address ?? '');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const changes = usePublicationChanges(
    [
      city,
      title,
      starts,
      ends,
      conditions,
      category,
      subcategory,
      target?.id,
      target?.kind,
      price,
      benefit,
      benefitValue,
      description,
      code,
      venue,
      address,
      admission,
      location,
    ],
    busy,
  );
  const [correcting, setCorrecting] = useState(false);
  const [remove, setRemove] = useState(false);
  const [cursors, setCursors] = useState<string[]>([]);
  const running = useRef(false);
  const draft = !campaign || campaign.status === 'draft';
  const ended = !!campaign?.ended;
  const [openedAt] = useState(Date.now);
  const expired = !!campaign && !draft && Date.parse(campaign.ends) <= openedAt;
  const canCorrect =
    merchant.status === 'approved' &&
    campaign?.moderation === 'blocked' &&
    (campaign.status === 'published' || campaign.status === 'paused');
  const correctionMode = correcting && canCorrect;
  const readOnly =
    merchant.status === 'suspended' ||
    (!!campaign &&
      (campaign.moderation !== 'clear' ||
        campaign.status === 'archived' ||
        ended ||
        expired ||
        (!draft && merchant.status !== 'approved')));
  const editable = !readOnly && !busy;
  const changeScope = editable && draft;
  const promotion = kind === 'promotion';
  const cursor = cursors.at(-1);
  const targets = useQuery({
    queryKey: [...key, 'promotion-targets', city, cursor],
    queryFn: () => loadPromotionTargets(merchant.id, city, cursor),
    enabled: promotion && !!city && draft && !readOnly,
  });
  const listing = useQuery({
    queryKey: [...key, 'listing', target?.kind, target?.id],
    queryFn: () =>
      target ? loadListing(merchant.id, target.kind, target.id) : Promise.resolve(null),
    enabled: promotion && !!target,
  });
  const basePrice = listing.data?.price;
  const eligibleCategories = categories.filter(
    (row) =>
      (kind !== 'event' || row.slug === 'eventos' || row.id === category) &&
      account.classifications.some((classification) => classification.category_id === row.id),
  );
  const scoped = account.classifications.filter((row) => row.category_id === category);
  const categoryWide = scoped.some((row) => row.subcategory_id === null);
  const subs = (eligibleCategories.find((row) => row.id === category)?.subcategories ?? []).filter(
    (row) =>
      categoryWide || scoped.some((classification) => classification.subcategory_id === row.id),
  );
  const units = account.locations.filter(
    (unit) => unit.city_id === city && (unit.is_active || unit.id === location),
  );
  const contacts = account.contacts.filter(
    (contact) =>
      contact.is_active &&
      contact.is_public &&
      (contact.location_id === null || contact.location_id === location),
  );
  const valueInCents = (input: string) => {
    try {
      return parsePrice(input);
    } catch {
      return undefined;
    }
  };
  const currentPrice = valueInCents(price);
  const discount =
    basePrice && currentPrice && currentPrice < basePrice
      ? Number((BigInt(basePrice - currentPrice) * 100n) / BigInt(basePrice))
      : undefined;
  const benefitCents = benefit === 'fixed' ? valueInCents(benefitValue) : undefined;
  const priceLabel =
    kind === 'coupon'
      ? benefitCents
        ? publicationPrice(benefitCents) + ' de desconto'
        : benefit === 'percentage' && benefitValue
          ? benefitValue + '% de desconto'
          : undefined
      : kind === 'event' && admission === 'free'
        ? 'Entrada gratuita'
        : currentPrice && (kind === 'promotion' || admission === 'paid')
          ? publicationPrice(currentPrice)
          : undefined;

  async function run(action: () => Promise<void | false>, success: string) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setMessage('');
    try {
      if ((await action()) === false) return;
      await refresh();
      setMessage(success);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível concluir a operação.');
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  async function save() {
    const validation: Record<string, string> = {};
    if (!title.trim()) validation.title = 'Informe o nome da publicação.';
    if (!timezone) validation.city = 'Escolha a cidade.';
    const date = (key: 'starts' | 'ends', text: string, previous?: string) => {
      if (!timezone) return undefined;
      try {
        return parseCampaignTime(text, timezone, previous);
      } catch (error) {
        validation[key] = error instanceof Error ? error.message : 'Confira a data e o horário.';
        return undefined;
      }
    };
    const startsAt = date('starts', starts, campaign?.starts);
    const endsAt = date('ends', ends, campaign?.ends);
    if (startsAt && endsAt && Date.parse(startsAt) >= Date.parse(endsAt))
      validation.ends = 'Escolha um término depois do início.';
    else if (!draft && endsAt && Date.parse(endsAt) <= Date.now())
      validation.ends = 'Escolha um término futuro.';
    if (promotion) {
      if (!target || !basePrice)
        validation.target = 'Escolha um produto ou serviço com preço normal.';
      if (!currentPrice) validation.price = 'Informe um preço promocional maior que zero.';
      else if (basePrice && currentPrice >= basePrice)
        validation.price = 'O preço da promoção precisa ser menor que o preço normal.';
    } else {
      if (draft && !category) validation.category = 'Escolha uma categoria.';
      else if (draft && !categoryWide && !subcategory)
        validation.subcategory = 'Escolha uma subcategoria.';
      if (!description.trim())
        validation.description =
          kind === 'coupon' ? 'Descreva o benefício do cupom.' : 'Descreva o evento.';
      if (kind === 'coupon') {
        if (benefit === 'fixed' && (!benefitCents || benefitCents > 2147483647))
          validation.benefit = 'Informe um valor de desconto válido em reais.';
        if (
          benefit === 'percentage' &&
          (!/^\d{1,3}$/.test(benefitValue.trim()) ||
            Number(benefitValue) < 1 ||
            Number(benefitValue) > 100)
        )
          validation.benefit = 'Informe um percentual inteiro de 1 a 100.';
      } else if (admission === 'paid' && !currentPrice) {
        validation.price = 'Informe um preço de ingresso maior que zero.';
      }
    }
    setErrors(validation);
    if (Object.keys(validation).length || !startsAt || !endsAt)
      throw Error('Confira os campos indicados antes de salvar.');
    const fields: Record<string, string | number | null> = {
      title: title.trim(),
      starts_at: startsAt,
      ends_at: endsAt,
    };
    let classification = { category, subcategory: subcategory || null };
    if (promotion) {
      if (!target || !currentPrice) throw Error('Confira o anúncio e o preço da promoção.');
      Object.assign(fields, {
        promotional_price_cents: currentPrice,
        conditions: conditions.trim(),
      });
      if (draft) {
        const inherited = listing.data?.classifications.find((item) =>
          account.classifications.some(
            (scope) =>
              scope.category_id === item.category &&
              (scope.subcategory_id === null || scope.subcategory_id === item.subcategory),
          ),
        );
        if (!inherited)
          throw Error('O anúncio precisa de uma classificação ativa na sua área de atuação.');
        classification = inherited;
        fields.product_listing_id = target.kind === 'product_listing' ? target.id : null;
        fields.service_listing_id = target.kind === 'service_listing' ? target.id : null;
      }
    } else {
      if (kind === 'coupon') {
        const value =
          benefit === 'fixed'
            ? (benefitCents ?? null)
            : benefit === 'percentage'
              ? Number(benefitValue)
              : null;
        Object.assign(fields, {
          benefit_type: benefit,
          benefit_value: value,
          benefit_description: description.trim(),
          code: code.trim() || null,
          conditions: conditions.trim(),
        });
      } else {
        Object.assign(fields, {
          description: description.trim(),
          venue_name: venue.trim() || null,
          venue_address: address.trim() || null,
          admission_type: admission,
          admission_price_cents: admission === 'paid' ? (currentPrice ?? null) : null,
          admission_conditions: conditions.trim() || null,
          ...(draft ? { location_id: location || null } : {}),
        });
      }
    }
    const original = campaign?.classifications[0];
    const changed =
      draft &&
      (original?.category !== classification.category ||
        original.subcategory !== classification.subcategory);
    const saved = id(
      await commercialRpc('advertiser_save_content_v1', {
        advertiser_id: merchant.id,
        city_id: city,
        kind,
        fields,
        content_id: campaign?.id,
        ...(changed
          ? { category_id: classification.category, subcategory_id: classification.subcategory }
          : {}),
      }),
    );
    changes.markSaved();
    if (!campaign) {
      router.setParams({ id: saved, salvo: '1' });
      await refresh();
      return false as const;
    }
  }

  function upload() {
    if (!campaign) return;
    void run(async () => {
      const image = await launchImageLibraryAsync({ mediaTypes: ['images'], base64: true });
      if (image.canceled) return false;
      const encoded = image.assets[0]?.base64;
      if (!encoded) throw Error('Não foi possível ler a imagem selecionada.');
      if (encoded.length > 6666668) throw Error('Escolha uma imagem de até 5 MB.');
      const bytes = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
      await changeImage(merchant.id, kind, campaign.media, bytes.buffer, campaign.id);
    }, 'Imagem salva.');
  }

  const descriptionField = (
    <MerchantField
      label={kind === 'coupon' ? 'Descrição do benefício' : 'Descrição'}
      required
      error={errors.description}
      placeholder={
        kind === 'coupon'
          ? 'Ex.: Brinde na primeira visita'
          : 'Ex.: Feira com artesanato e música ao vivo'
      }
      value={description}
      onChangeText={setDescription}
      editable={editable || (correctionMode && !busy)}
      multiline
      maxLength={4000}
    />
  );
  const conditionsField = (
    <MerchantField
      label={kind === 'event' ? 'Condições de ingresso' : 'Condições de utilização'}
      value={conditions}
      onChangeText={setConditions}
      multiline
      maxLength={4000}
      editable={editable || (correctionMode && promotion && !busy)}
    />
  );

  return (
    <>
      {changes.warning}
      {campaign && (
        <SectionTitle
          compact
          title={
            campaign.status === 'archived'
              ? situationLabels.archived
              : campaign.moderation === 'in_review'
                ? 'Correção em revisão'
                : situationLabels[
                    campaign.moderation !== 'clear'
                      ? 'moderated'
                      : ended
                        ? 'ended'
                        : expired
                          ? 'expired'
                          : campaign.status === 'published' &&
                              Date.parse(campaign.starts) > openedAt
                            ? 'scheduled'
                            : campaign.status
                  ]
          }
        />
      )}
      {readOnly && !correctionMode && (
        <CatalogEmpty message="Este conteúdo está disponível para consulta." />
      )}

      {campaign && campaign.moderation !== 'clear' && (
        <PublicationHistory
          merchant={merchant}
          kind={kind}
          content={campaign.id}
          onCorrect={
            canCorrect && !correcting && !busy
              ? (values) => {
                  if (values) {
                    setTitle(values.title);
                    if (kind === 'promotion') setConditions(values.text);
                    else setDescription(values.text);
                  }
                  setCorrecting(true);
                }
              : undefined
          }
        />
      )}
      {correctionMode && (
        <CatalogEmpty message="Edite o título e o texto principal da versão corrigida." />
      )}
      <PublicationSection title={correctionMode ? 'O que será corrigido' : 'Sobre a publicação'}>
        <MerchantField
          label={
            kind === 'event'
              ? 'Nome do evento'
              : kind === 'coupon'
                ? 'Nome do cupom'
                : 'Nome da promoção'
          }
          required
          error={errors.title}
          placeholder={
            kind === 'event'
              ? 'Ex.: Feira de artesanato'
              : kind === 'coupon'
                ? 'Ex.: Desconto de boas-vindas'
                : 'Ex.: Oferta de sábado'
          }
          value={title}
          onChangeText={setTitle}
          maxLength={160}
          editable={editable || (correctionMode && !busy)}
        />
        {correctionMode
          ? promotion
            ? conditionsField
            : descriptionField
          : !promotion && descriptionField}
      </PublicationSection>
      {correctionMode && campaign && (
        <CatalogAction
          label="Enviar correção para revisão"
          loading={busy}
          onPress={() =>
            void run(async () => {
              await submitCorrection(
                merchant.id,
                kind,
                campaign.id,
                title,
                kind === 'promotion' ? conditions : description,
              );
              changes.markSaved();
              setCorrecting(false);
            }, 'Correção enviada para revisão.')
          }
        />
      )}
      <PublicationSection title={promotion ? 'Anúncio e preço' : 'Onde anunciar'}>
        <Choice
          label="Cidade *"
          error={errors.city}
          items={cities}
          value={city}
          disabled={!changeScope || !!campaign}
          onChange={(value) => {
            setCity(value);
            setLocation('');
            setTarget(null);
            setCursors([]);
          }}
        />
        {promotion ? (
          <>
            {changeScope && !!city && (
              <>
                {targets.isPending && <CatalogEmpty message="Carregando anúncios elegíveis…" />}
                {targets.isError && <QueryError retry={() => void targets.refetch()} />}
                {targets.data?.length === 0 && (
                  <CatalogEmpty message="Nenhum anúncio elegível nesta página." />
                )}
                <Choice
                  label="Produto ou serviço *"
                  error={errors.target}
                  disabled={busy}
                  value={target?.id ?? ''}
                  items={(targets.data ?? []).map((item) => ({
                    id: item.id,
                    name: [
                      item.title,
                      item.kind === 'product_listing' ? 'Produto' : 'Serviço',
                      item.price == null ? undefined : publicationPrice(item.price),
                    ]
                      .filter(Boolean)
                      .join(' · '),
                    icon: item.kind === 'product_listing' ? 'basket' : 'briefcase',
                  }))}
                  onChange={(value) => {
                    const selected = targets.data?.find((item) => item.id === value);
                    if (selected) {
                      setTarget(selected);
                      if (!campaign) setTitle(selected.title);
                    }
                  }}
                />
                {!!cursors.length && (
                  <CatalogAction
                    label="Anúncios anteriores"
                    tone="text"
                    onPress={() => setCursors(cursors.slice(0, -1))}
                  />
                )}
                {targets.data?.length === 15 && (
                  <CatalogAction
                    label="Mais anúncios"
                    tone="text"
                    onPress={() => {
                      const last = targets.data?.at(-1);
                      if (last) setCursors([...cursors, last.id]);
                    }}
                  />
                )}
              </>
            )}
            {listing.isError && <QueryError retry={() => void listing.refetch()} />}
            {listing.data && (
              <CatalogEmpty
                message={
                  listing.data.title +
                  ' · Preço normal: ' +
                  (basePrice == null ? 'indisponível' : publicationPrice(basePrice))
                }
              />
            )}
            <MerchantMoneyField
              label="Preço promocional em reais"
              required
              error={errors.price}
              value={price}
              onChangeText={setPrice}
              editable={editable}
              maxLength={20}
            />
            {discount !== undefined && <CatalogEmpty message={'Desconto de ' + discount + '%'} />}
          </>
        ) : (
          <>
            <Choice
              label="Categoria *"
              error={errors.category}
              items={eligibleCategories}
              value={category}
              disabled={!changeScope}
              onChange={(value) => {
                setCategory(value);
                setSubcategory('');
              }}
            />
            {!!subs.length && (
              <Choice
                label={categoryWide ? 'Subcategoria' : 'Subcategoria *'}
                error={errors.subcategory}
                items={categoryWide ? [{ id: '', name: 'Sem subcategoria' }, ...subs] : subs}
                value={subcategory}
                disabled={!changeScope}
                onChange={setSubcategory}
              />
            )}
          </>
        )}
      </PublicationSection>
      {!promotion && (
        <PublicationSection title={kind === 'coupon' ? 'Benefício' : 'Local e ingresso'}>
          {kind === 'coupon' ? (
            <>
              <PublicationChips
                items={benefitTypes.map((id, index) => ({
                  id,
                  name: benefitNames[index],
                  icon: benefitIcons[index],
                }))}
                value={benefit}
                onChange={(value) => {
                  setBenefit(value);
                  setBenefitValue('');
                }}
                disabled={!editable}
              />
              {benefit === 'fixed' && (
                <MerchantMoneyField
                  label="Valor do desconto"
                  required
                  value={benefitValue}
                  onChangeText={setBenefitValue}
                  editable={editable}
                  error={errors.benefit}
                />
              )}
              {benefit === 'percentage' && (
                <MerchantField
                  label="Percentual de desconto"
                  required
                  value={benefitValue}
                  onChangeText={setBenefitValue}
                  editable={editable}
                  error={errors.benefit}
                  placeholder="Ex.: 10"
                  keyboardType="number-pad"
                  maxLength={3}
                />
              )}
              <MerchantField
                label="Código (opcional)"
                placeholder="Ex.: PRIMEIRAVISITA"
                value={code}
                onChangeText={setCode}
                editable={editable}
                maxLength={120}
              />
            </>
          ) : (
            <>
              <Choice
                label="Unidade comercial"
                items={[
                  { id: '', name: 'Sem unidade vinculada' },
                  ...units.map((unit) => ({
                    id: unit.id,
                    name: unit.display_name,
                  })),
                ]}
                value={location}
                disabled={!changeScope}
                onChange={setLocation}
              />
              <MerchantField
                label="Nome do local"
                placeholder="Ex.: Praça da Matriz"
                value={venue}
                onChangeText={setVenue}
                editable={editable}
                maxLength={160}
              />
              <MerchantField
                label="Endereço do evento"
                placeholder="Ex.: Rua das Flores, 120"
                value={address}
                onChangeText={setAddress}
                editable={editable}
                maxLength={400}
              />
              <Choice
                label="Ingresso"
                items={admissionTypes.map((id, index) => ({ id, name: admissionNames[index] }))}
                value={admission}
                onChange={setAdmission}
                disabled={!editable}
              />
              {admission === 'paid' && (
                <MerchantMoneyField
                  label="Preço do ingresso em reais"
                  required
                  error={errors.price}
                  value={price}
                  onChangeText={setPrice}
                  editable={editable}
                  maxLength={20}
                />
              )}
              <SectionTitle compact title="Contato público do perfil" />
              <CatalogEmpty
                message={
                  contacts.length
                    ? contacts.map((row) => row.contact_value).join(' · ')
                    : 'Cadastre um contato comercial público no perfil para publicar.'
                }
              />
            </>
          )}
        </PublicationSection>
      )}
      <PublicationSection title={kind === 'event' ? 'Data e horário' : 'Validade'}>
        {timezone && (
          <CatalogEmpty message={'Horário de ' + cities.find((item) => item.id === city)?.name} />
        )}
        <PublicationDateField
          label="Início"
          value={starts}
          onChange={setStarts}
          editable={editable}
          timezone={timezone}
          error={errors.starts}
        />
        <PublicationDateField
          label="Término"
          value={ends}
          onChange={setEnds}
          editable={editable}
          timezone={timezone}
          error={errors.ends}
        />
        {(!correctionMode || !promotion) && conditionsField}
      </PublicationSection>

      {!readOnly && (
        <CatalogAction
          label={draft ? 'Salvar rascunho' : 'Salvar alterações'}
          loading={busy}
          onPress={() => void run(save, draft ? 'Rascunho salvo.' : 'Alterações salvas.')}
        />
      )}
      {campaign && (
        <>
          <PublicationSection title="Foto">
            <ImageActions
              key={campaign.media ?? 'empty'}
              title="Foto da publicação"
              media={campaign.media}
              uri={
                campaign.media && catalogEnv.url
                  ? catalogEnv.url + '/functions/v1/commercial-images-v1/private/' + campaign.media
                  : undefined
              }
              token={session?.access_token}
              busy={busy}
              readOnly={readOnly || changes.dirty}
              upload={upload}
              remove={campaign.media ? () => setRemove(true) : undefined}
            />
            {remove && (
              <>
                <CatalogEmpty message="Remover a imagem desta publicação?" />
                <CatalogAction
                  label="Confirmar remoção"
                  disabled={busy}
                  onPress={() => {
                    setRemove(false);
                    void run(
                      () => changeImage(merchant.id, kind, campaign.media, undefined, campaign.id),
                      'Imagem removida.',
                    );
                  }}
                />
                <CatalogAction
                  label="Cancelar"
                  disabled={busy}
                  tone="secondary"
                  onPress={() => setRemove(false)}
                />
              </>
            )}
          </PublicationSection>
        </>
      )}
      {!campaign && (
        <CatalogEmpty message="Depois de salvar o rascunho, você pode adicionar uma foto." />
      )}
      {!correctionMode && (
        <CatalogAction
          label="Ver prévia"
          tone="secondary"
          disabled={busy}
          onPress={() => setPreview(true)}
        />
      )}
      {preview && (
        <PublicationPreview
          kind={kind}
          title={title}
          text={promotion ? '' : description}
          price={priceLabel}
          media={campaign?.media}
          close={() => setPreview(false)}
          period={[starts, ends].filter(Boolean).join(' — ')}
          location={kind === 'event' ? [venue, address].filter(Boolean).join(' · ') : undefined}
          conditions={conditions}
          code={kind === 'coupon' ? code : undefined}
          needsSave={draft && merchant.status === 'approved' && (!campaign || changes.dirty)}
          publish={
            !readOnly && draft && merchant.status === 'approved' && !changes.dirty && campaign
              ? () => {
                  setPreview(false);
                  void run(async () => {
                    await changeContentState(merchant.id, kind, campaign.id, 'publish');
                    router.setParams({ salvo: '0' });
                  }, 'Publicação enviada ao CITYONN.');
                }
              : undefined
          }
        />
      )}
      {campaign?.moderation === 'clear' && !changes.dirty && (
        <PublicationHistory merchant={merchant} kind={kind} content={campaign.id} />
      )}
      {!!message && <CatalogEmpty message={message} />}
      <PublicationsBack />
    </>
  );
}
