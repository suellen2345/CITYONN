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
  campaignSections,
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
import { MerchantField } from './merchant-fields';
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

const benefitNames = ['Percentual', 'Valor em reais', 'Descritivo'];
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
  let discount: number | undefined;
  if (basePrice && /^\d+(?:[,.]\d{1,2})?$/.test(price.trim())) {
    const value = Math.round(Number(price.trim().replace(',', '.')) * 100);
    if (Number.isSafeInteger(value) && value > 0 && value < basePrice)
      discount = Number((BigInt(basePrice - value) * 100n) / BigInt(basePrice));
  }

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
    if (!timezone || !title.trim()) throw Error('Informe o título e a cidade.');
    const startsAt = parseCampaignTime(starts, timezone, campaign?.starts);
    const endsAt = parseCampaignTime(ends, timezone, campaign?.ends);
    if (Date.parse(startsAt) >= Date.parse(endsAt))
      throw Error('O término deve ser posterior ao início.');
    if (!draft && Date.parse(endsAt) <= Date.now()) throw Error('Informe um término futuro.');
    const fields: Record<string, string | number | null> = {
      title: title.trim(),
      starts_at: startsAt,
      ends_at: endsAt,
    };
    let classification = { category, subcategory: subcategory || null };
    if (promotion) {
      if (!target || !basePrice)
        throw Error('Selecione um produto ou serviço elegível com preço normal.');
      const value = parsePrice(price);
      if (value >= basePrice) throw Error('O preço promocional deve ser menor que o preço normal.');
      Object.assign(fields, { promotional_price_cents: value, conditions: conditions.trim() });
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
      if (draft && (!category || (!categoryWide && !subcategory)))
        throw Error('Selecione uma classificação da sua atuação.');
      if (!description.trim())
        throw Error(kind === 'coupon' ? 'Descreva o benefício do cupom.' : 'Descreva o evento.');
      if (kind === 'coupon') {
        const value =
          benefit === 'fixed'
            ? parsePrice(benefitValue)
            : benefit === 'percentage'
              ? Number(benefitValue)
              : null;
        if (
          benefit === 'percentage' &&
          (!/^\d{1,3}$/.test(benefitValue.trim()) || value === null || value < 1 || value > 100)
        )
          throw Error('Informe um percentual inteiro entre 1 e 100.');
        if (value !== null && value > 2147483647)
          throw Error('Informe um benefício dentro do limite permitido.');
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
          admission_price_cents: admission === 'paid' ? parsePrice(price) : null,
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
    if (!campaign) {
      await refresh();
      router.replace({
        pathname: '/anunciante/[secao]',
        params: { secao: campaignSections[kind], id: saved, salvo: '1' },
      });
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
      {!!message && <CatalogEmpty message={message} />}

      {campaign && (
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
      <MerchantField
        label={kind === 'event' ? 'Nome do evento' : 'Título'}
        value={title}
        onChangeText={setTitle}
        maxLength={160}
        editable={editable || (correctionMode && !busy)}
      />
      {correctionMode && (promotion ? conditionsField : descriptionField)}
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
              setCorrecting(false);
            }, 'Correção enviada para revisão.')
          }
        />
      )}
      <Choice
        label="Cidade"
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
                label="Produto ou serviço"
                disabled={busy}
                value={target?.id ?? ''}
                items={(targets.data ?? []).map((item) => ({
                  id: item.id,
                  name:
                    item.title + (item.kind === 'product_listing' ? ' · Produto' : ' · Serviço'),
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
                (basePrice == null ? 'indisponível' : 'R$ ' + formatEditablePrice(basePrice))
              }
            />
          )}
          <MerchantField
            label="Preço promocional em reais"
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
            editable={editable}
            maxLength={20}
          />
          {discount !== undefined && <CatalogEmpty message={'Desconto de ' + discount + '%'} />}
        </>
      ) : (
        <>
          {!correctionMode && descriptionField}
          <Choice
            label="Classificação"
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
              label="Subcategoria"
              items={categoryWide ? [{ id: '', name: 'Sem subcategoria' }, ...subs] : subs}
              value={subcategory}
              disabled={!changeScope}
              onChange={setSubcategory}
            />
          )}
          {kind === 'coupon' ? (
            <>
              <Choice
                label="Benefício"
                items={benefitTypes.map((id, index) => ({ id, name: benefitNames[index] }))}
                value={benefit}
                onChange={(value) => {
                  setBenefit(value);
                  setBenefitValue('');
                }}
                disabled={!editable}
              />
              {benefit !== 'descriptive' && (
                <MerchantField
                  label={
                    benefit === 'fixed' ? 'Valor do benefício em reais' : 'Percentual de desconto'
                  }
                  value={benefitValue}
                  onChangeText={setBenefitValue}
                  keyboardType="decimal-pad"
                  editable={editable}
                  maxLength={20}
                />
              )}
              <MerchantField
                label="Código (opcional)"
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
                value={venue}
                onChangeText={setVenue}
                editable={editable}
                maxLength={160}
              />
              <MerchantField
                label="Endereço do evento"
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
                <MerchantField
                  label="Preço do ingresso em reais"
                  value={price}
                  onChangeText={setPrice}
                  keyboardType="decimal-pad"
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
        </>
      )}
      {!!timezone && <CatalogEmpty message={'Horários da cidade · ' + timezone} />}
      <MerchantField
        label="Início (DD/MM/AAAA HH:MM)"
        value={starts}
        onChangeText={setStarts}
        editable={editable}
        maxLength={16}
      />
      <MerchantField
        label="Término (DD/MM/AAAA HH:MM)"
        value={ends}
        onChangeText={setEnds}
        editable={editable}
        maxLength={16}
      />
      {(!correctionMode || !promotion) && conditionsField}

      {!readOnly && (
        <CatalogAction
          label={draft ? 'Salvar rascunho' : 'Salvar alterações'}
          loading={busy}
          onPress={() => void run(save, 'Alterações salvas.')}
        />
      )}
      {campaign && (
        <>
          <ImageActions
            key={campaign.media ?? 'empty'}
            title="Imagem da publicação"
            media={campaign.media}
            uri={
              campaign.media && catalogEnv.url
                ? catalogEnv.url + '/functions/v1/commercial-images-v1/private/' + campaign.media
                : undefined
            }
            token={session?.access_token}
            busy={busy}
            readOnly={readOnly}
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
          {!readOnly && draft && merchant.status === 'approved' && (
            <CatalogAction
              label="Publicar versão salva"
              disabled={busy}
              onPress={() =>
                void run(async () => {
                  await changeContentState(merchant.id, kind, campaign.id, 'publish');
                }, 'Conteúdo publicado.')
              }
            />
          )}
        </>
      )}
    </>
  );
}
