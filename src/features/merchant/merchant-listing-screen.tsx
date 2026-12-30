import { useQuery } from '@tanstack/react-query';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { SectionTitle } from '@/components/section-title';
import { catalogEnv } from '@/config/env';
import { publicRpc } from '@/services/catalog/public-api';
import type { PublicCategoryV1 } from '@/services/catalog/transport/public-v1';
import { listRemoteCities } from '@/services/catalog/remote-catalog';

import type { Merchant } from './merchant-authority';
import {
  changeImage,
  commercialRpc,
  id,
  loadDashboard,
  type Dashboard,
} from './merchant-commercial';
import { Choice, ImageActions } from './merchant-commercial-screen';
import {
  changeContentState,
  formatEditablePrice,
  loadListing,
  parsePrice,
  searchCommercialCatalog,
  situationLabels,
  type Listing,
  type ListingKind,
} from './merchant-content';
import { QueryError, useContentCache } from './merchant-content-screen';
import {
  PublicationDialog,
  PublicationPreview,
  PublicationSection,
  PublicationsBack,
  usePublicationChanges,
} from './merchant-publication-form';
import { PublicationChips, publicationPrice } from './merchant-publication-ui';
import { MerchantField, MerchantMoneyField } from './merchant-fields';
import { submitCorrection } from './merchant-moderation';
import { PublicationHistory } from './merchant-moderation-screen';
import { useMerchantSession } from './merchant-session';

const pricingOptions = [
  { id: 'fixed', name: 'Preço fixo' },
  { id: 'from', name: 'A partir de' },
  { id: 'quote', name: 'Sob consulta' },
] satisfies { id: Listing['pricing']; name: string }[];

const catalogLabels = {
  unlinked: 'Sem vínculo com o catálogo',
  pending: 'Vínculo solicitado, aguardando revisão',
  confirmed: 'Vínculo confirmado',
  rejected: 'Vínculo recusado',
};

export function MerchantListingScreen({
  merchant,
  kind,
  content,
}: {
  merchant: Merchant;
  kind: ListingKind;
  content?: string;
}) {
  const { key } = useContentCache(merchant);
  const [message, setMessage] = useState('');
  const listing = useQuery({
    queryKey: [...key, 'listing', kind, content],
    queryFn: () => (content ? loadListing(merchant.id, kind, content) : Promise.resolve(null)),
    refetchOnWindowFocus: false,
  });
  const options = useQuery({
    queryKey: [...key, 'listing-options'],
    queryFn: async () => {
      const [account, cities, taxonomy] = await Promise.all([
        loadDashboard(merchant.id),
        listRemoteCities(),
        publicRpc('get_categories_v1', {}),
      ]);
      return {
        account,
        cities: cities.filter((city) => account.cities.includes(city.id)),
        categories: taxonomy?.items ?? [],
      };
    },
  });
  if (listing.isPending || options.isPending)
    return <CatalogEmpty message="Carregando formulário…" />;
  if (listing.isError || options.isError)
    return (
      <QueryError
        retry={() => {
          void listing.refetch();
          void options.refetch();
        }}
      />
    );
  return (
    <ListingForm
      key={listing.data?.updatedAt ?? 'new'}
      merchant={merchant}
      kind={kind}
      listing={listing.data}
      account={options.data.account}
      cities={options.data.cities}
      categories={options.data.categories}
      message={message}
      setMessage={setMessage}
      reload={() => void listing.refetch()}
    />
  );
}

type ListingOptions = {
  account: Dashboard;
  cities: { id: string; name: string }[];
  categories: PublicCategoryV1[];
};

function ListingForm({
  merchant,
  kind,
  listing,
  account,
  cities,
  categories,
  message,
  setMessage,
  reload,
}: ListingOptions & {
  merchant: Merchant;
  kind: ListingKind;
  listing: Listing | null;
  message: string;
  setMessage: (message: string) => void;
  reload: () => void;
}) {
  const router = useRouter();
  const session = useMerchantSession();
  const { refresh } = useContentCache(merchant);
  const [title, setTitle] = useState(listing?.title ?? '');
  const [description, setDescription] = useState(listing?.description ?? '');
  const [city, setCity] = useState(listing?.city ?? (cities.length === 1 ? cities[0].id : ''));
  const [location, setLocation] = useState(listing?.location ?? '');
  const [category, setCategory] = useState(listing?.classifications[0]?.category ?? '');
  const [subcategory, setSubcategory] = useState(listing?.classifications[0]?.subcategory ?? '');
  const [pricing, setPricing] = useState<Listing['pricing']>(listing?.pricing ?? 'fixed');
  const [price, setPrice] = useState(formatEditablePrice(listing?.price));
  const [busy, setBusy] = useState(false);
  const [confirmPrice, setConfirmPrice] = useState(false);
  const [preview, setPreview] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const changes = usePublicationChanges(
    [title, description, city, location, category, subcategory, pricing, price],
    busy,
  );
  const [correcting, setCorrecting] = useState(false);
  const [removeImage, setRemoveImage] = useState(false);
  const running = useRef(false);
  const product = kind === 'product_listing';
  const draft = !listing || listing.status === 'draft';
  const approved = merchant.status === 'approved';
  const canCorrect =
    merchant.status === 'approved' &&
    listing?.moderation === 'blocked' &&
    (listing.status === 'published' || listing.status === 'paused');
  const correctionMode = correcting && canCorrect;
  const readOnly =
    merchant.status === 'suspended' ||
    (!!listing &&
      (listing.moderation !== 'clear' || listing.status === 'archived' || (!draft && !approved)));
  const canPrice = !readOnly && (!listing || approved);
  const canChangeScope = draft && !readOnly;
  const allowedCategories = categories.filter((row) =>
    account.classifications.some((classification) => classification.category_id === row.id),
  );
  const scoped = account.classifications.filter((item) => item.category_id === category);
  const categoryWide = scoped.some((item) => item.subcategory_id === null);
  const subs = (allowedCategories.find((item) => item.id === category)?.subcategories ?? []).filter(
    (sub) => categoryWide || scoped.some((item) => item.subcategory_id === sub.id),
  );
  const units = account.locations.filter(
    (unit) => unit.city_id === city && (unit.is_active || unit.id === location),
  );
  const actionsEnabled = !readOnly && approved && !!listing;
  const media = listing?.media;
  let priceLabel: string | undefined;
  if (!product && pricing === 'quote') priceLabel = 'Sob consulta';
  else {
    try {
      priceLabel = (pricing === 'from' ? 'A partir de ' : '') + publicationPrice(parsePrice(price));
    } catch {
      priceLabel = undefined;
    }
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

  function save() {
    const validation: Record<string, string> = {};
    if (!title.trim()) validation.title = 'Informe o nome da publicação.';
    if (!city) validation.city = 'Escolha a cidade onde deseja anunciar.';
    if (canChangeScope && !category) validation.category = 'Escolha uma categoria.';
    else if (canChangeScope && !categoryWide && !subcategory)
      validation.subcategory = 'Escolha uma subcategoria.';
    let cents = listing?.price;
    if (canPrice) {
      if (!product && pricing === 'quote') cents = null;
      else {
        try {
          cents = parsePrice(price);
        } catch {
          validation.price = 'Informe um preço maior que zero. Ex.: 29,90.';
        }
      }
    }
    setErrors(validation);
    if (Object.keys(validation).length) {
      setMessage('Confira os campos indicados antes de salvar.');
      return;
    }
    void run(
      async () => {
        const fields = {
          title: title.trim(),
          description: description.trim(),
          ...(canChangeScope ? { location_id: location || null } : {}),
        };
        const scope = { advertiser_id: merchant.id, kind, city_id: city };
        const original = listing?.classifications[0];
        const classification =
          canChangeScope &&
          (!original ||
            original.category !== category ||
            original.subcategory !== (subcategory || null))
            ? { category_id: category, subcategory_id: subcategory || null }
            : {};
        if (listing) {
          await commercialRpc('advertiser_edit_listing_v1', {
            ...scope,
            ...classification,
            fields,
            content_id: listing.id,
            expected_updated_at: listing.updatedAt,
            price_cents: cents,
            pricing_type: product ? null : pricing,
          });
        } else {
          const result = id(
            await commercialRpc('advertiser_save_content_v1', {
              ...scope,
              ...classification,
              fields: {
                ...fields,
                price_cents: cents,
                ...(!product ? { pricing_type: pricing } : {}),
              },
            }),
          );
          changes.markSaved();
          router.setParams({ id: result, salvo: '1' });
          await refresh();
          return false;
        }
        changes.markSaved();
      },
      draft ? 'Rascunho salvo.' : 'Alterações salvas.',
    );
  }

  function uploadImage() {
    if (!listing) return;
    void run(async () => {
      const picked = await launchImageLibraryAsync({ mediaTypes: ['images'], base64: true });
      if (picked.canceled) return false;
      const encoded = picked.assets[0]?.base64;
      if (!encoded) throw Error('Não foi possível ler a imagem selecionada.');
      if (encoded.length > 6666668) throw Error('Escolha uma imagem de até 5 MB.');
      const bytes = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
      await changeImage(merchant.id, kind, listing.media, bytes.buffer, listing.id);
    }, 'Imagem salva.');
  }

  return (
    <>
      {changes.warning}
      {listing && (
        <SectionTitle
          title={
            listing.status === 'archived'
              ? situationLabels.archived
              : listing.moderation === 'in_review'
                ? 'Correção em revisão'
                : situationLabels[listing.moderation === 'blocked' ? 'moderated' : listing.status]
          }
          compact
        />
      )}
      {readOnly && !correctionMode && (
        <CatalogEmpty message="Este conteúdo está disponível para consulta." />
      )}
      {message.includes('Recarregue') && (
        <CatalogAction label="Recarregar dados do formulário" tone="secondary" onPress={reload} />
      )}

      {listing && listing.moderation !== 'clear' && (
        <PublicationHistory
          merchant={merchant}
          kind={kind}
          content={listing.id}
          onCorrect={
            canCorrect && !correcting && !busy
              ? (values) => {
                  if (values) {
                    setTitle(values.title);
                    setDescription(values.text);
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
          label={product ? 'Nome do produto' : 'Nome do serviço'}
          required
          error={errors.title}
          placeholder={product ? 'Ex.: Café moído 500 g' : 'Ex.: Instalação de ar-condicionado'}
          value={title}
          onChangeText={setTitle}
          maxLength={160}
          editable={(!readOnly || correctionMode) && !busy}
        />
        <MerchantField
          label="Descrição"
          placeholder={
            product
              ? 'Ex.: Café de torra média, embalagem de 500 g'
              : 'Ex.: Instalação residencial com visita técnica'
          }
          value={description}
          onChangeText={setDescription}
          multiline
          maxLength={4000}
          editable={(!readOnly || correctionMode) && !busy}
        />
      </PublicationSection>
      {correctionMode && listing && (
        <CatalogAction
          label="Enviar correção para revisão"
          loading={busy}
          onPress={() =>
            void run(async () => {
              await submitCorrection(merchant.id, kind, listing.id, title, description);
              changes.markSaved();
              setCorrecting(false);
            }, 'Correção enviada para revisão.')
          }
        />
      )}
      <PublicationSection title="Onde anunciar">
        <Choice
          label="Cidade *"
          error={errors.city}
          items={cities}
          value={city}
          disabled={!!listing || busy || readOnly}
          onChange={(next) => {
            setCity(next);
            setLocation('');
          }}
        />
        <Choice
          label="Unidade comercial"
          items={[
            { id: '', name: 'Sem unidade vinculada' },
            ...units.map((unit) => ({ id: unit.id, name: unit.display_name })),
          ]}
          value={location}
          disabled={!canChangeScope || busy}
          onChange={setLocation}
        />
      </PublicationSection>
      <PublicationSection title="Categoria e preço">
        <Choice
          label="Categoria *"
          error={errors.category}
          items={allowedCategories}
          value={category}
          disabled={!canChangeScope || busy}
          onChange={(next) => {
            setCategory(next);
            setSubcategory('');
          }}
        />
        {subs.length > 0 && (
          <Choice
            label={categoryWide ? 'Subcategoria' : 'Subcategoria *'}
            error={errors.subcategory}
            items={categoryWide ? [{ id: '', name: 'Sem subcategoria' }, ...subs] : subs}
            value={subcategory}
            disabled={!canChangeScope || busy}
            onChange={setSubcategory}
          />
        )}
        {!product && (
          <PublicationChips
            items={pricingOptions}
            value={pricing}
            disabled={!canPrice || busy}
            onChange={setPricing}
          />
        )}
        {(product || pricing !== 'quote') && (
          <MerchantMoneyField
            label="Preço em reais"
            required
            error={errors.price}
            value={price}
            onChangeText={setPrice}
            editable={canPrice && !busy}
          />
        )}
      </PublicationSection>
      {!readOnly && (
        <CatalogAction
          label={draft ? 'Salvar rascunho' : 'Salvar alterações'}
          loading={busy}
          onPress={save}
        />
      )}
      {listing && (
        <>
          {product && (
            <CatalogEmpty
              message={
                listing.confirmedAt
                  ? 'Última confirmação de preço em ' +
                    new Date(listing.confirmedAt).toLocaleDateString('pt-BR')
                  : 'Preço ainda não confirmado para comparação.'
              }
            />
          )}
          {product && actionsEnabled && !changes.dirty && (
            <CatalogAction
              label="Confirmar preço salvo"
              tone="secondary"
              disabled={busy}
              onPress={() => setConfirmPrice(true)}
            />
          )}
          {confirmPrice && (
            <PublicationDialog
              title="Confirmar o preço atual?"
              close={() => setConfirmPrice(false)}
            >
              <CatalogEmpty message="O valor salvo continua igual. A confirmação atualiza a data usada na comparação." />
              <CatalogAction
                label="Confirmar preço"
                onPress={() => {
                  setConfirmPrice(false);
                  void run(async () => {
                    await changeContentState(merchant.id, kind, listing.id, 'confirm');
                  }, 'Preço confirmado sem alteração do valor.');
                }}
              />
              <CatalogAction label="Cancelar" tone="text" onPress={() => setConfirmPrice(false)} />
            </PublicationDialog>
          )}
          <PublicationSection title="Foto">
            <ImageActions
              key={listing.media ?? 'empty'}
              title="Foto da publicação"
              media={listing.media}
              uri={
                listing.media && catalogEnv.url
                  ? catalogEnv.url + '/functions/v1/commercial-images-v1/private/' + listing.media
                  : undefined
              }
              token={session?.access_token}
              busy={busy}
              readOnly={readOnly || changes.dirty}
              upload={uploadImage}
              remove={listing.media ? () => setRemoveImage(true) : undefined}
            />
            {removeImage && listing.media && (
              <>
                <CatalogEmpty message="Remover a imagem desta publicação?" />
                <CatalogAction
                  label="Confirmar remoção"
                  disabled={busy}
                  onPress={() => {
                    setRemoveImage(false);
                    void run(
                      () => changeImage(merchant.id, kind, listing.media, undefined, listing.id),
                      'Imagem removida.',
                    );
                  }}
                />
                <CatalogAction
                  label="Cancelar"
                  tone="secondary"
                  disabled={busy}
                  onPress={() => setRemoveImage(false)}
                />
              </>
            )}
          </PublicationSection>
          {listing.catalogStatus && <CatalogEmpty message={catalogLabels[listing.catalogStatus]} />}
          {product && actionsEnabled && !changes.dirty && listing.catalogStatus !== 'confirmed' && (
            <CatalogLookup merchant={merchant} content={listing.id} busy={busy} run={run} />
          )}
        </>
      )}
      {!listing && (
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
          text={description}
          price={priceLabel}
          media={media}
          close={() => setPreview(false)}
          needsSave={draft && approved && (!listing || changes.dirty)}
          publish={
            actionsEnabled && draft && !changes.dirty && listing
              ? () => {
                  setPreview(false);
                  void run(async () => {
                    await changeContentState(merchant.id, kind, listing.id, 'publish');
                    router.setParams({ salvo: '0' });
                  }, 'Publicação enviada ao CITYONN.');
                }
              : undefined
          }
        />
      )}
      {listing?.moderation === 'clear' && !changes.dirty && (
        <PublicationHistory merchant={merchant} kind={kind} content={listing.id} />
      )}
      {!!message && <CatalogEmpty message={message} />}
      <PublicationsBack />
    </>
  );
}

function CatalogLookup({
  merchant,
  content,
  busy,
  run,
}: {
  merchant: Merchant;
  content: string;
  busy: boolean;
  run: (action: () => Promise<void>, success: string) => Promise<void>;
}) {
  const { key } = useContentCache(merchant);
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [cursors, setCursors] = useState<string[]>([]);
  const cursor = cursors.at(-1);
  const [selected, setSelected] = useState<string>();
  const results = useQuery({
    queryKey: [...key, 'catalog', query, cursor],
    queryFn: () => searchCommercialCatalog(merchant.id, query, cursor),
    enabled: query.length >= 2,
  });

  return (
    <>
      <SectionTitle title="Comparação de preços" compact />
      <CatalogEmpty message="O vínculo é opcional. Escolha um produto idêntico no catálogo para solicitar a comparação de preços. Você pode publicar enquanto isso." />
      <MerchantField
        label="Nome, marca ou código de barras"
        value={text}
        onChangeText={setText}
        maxLength={120}
        editable={!busy}
      />
      <CatalogAction
        label="Pesquisar catálogo"
        tone="secondary"
        disabled={busy || text.trim().length < 2}
        onPress={() => {
          setQuery(text.trim());
          setCursors([]);
          setSelected(undefined);
        }}
      />
      {results.isLoading && <CatalogEmpty message="Buscando no catálogo…" />}
      {results.isError && <QueryError retry={() => void results.refetch()} />}
      {results.data?.length === 0 && <CatalogEmpty message="Nenhum produto nesta página." />}
      {results.data?.map((row) => (
        <CatalogAction
          key={row.id}
          disabled={busy}
          label={[
            row.name,
            row.brand,
            row.model,
            row.variant,
            row.quantity == null ? row.unit : [row.quantity, row.unit].join(' '),
          ]
            .filter(Boolean)
            .join(' · ')}
          tone={row.id === selected ? 'selected' : 'row'}
          accessibilityState={{ selected: row.id === selected }}
          onPress={() => setSelected(row.id)}
        />
      ))}
      {cursors.length > 0 && (
        <CatalogAction
          label="Página anterior do catálogo"
          tone="text"
          disabled={busy}
          onPress={() => {
            setCursors(cursors.slice(0, -1));
            setSelected(undefined);
          }}
        />
      )}
      {results.data?.length === 15 && (
        <CatalogAction
          label="Próxima página do catálogo"
          tone="text"
          disabled={busy}
          onPress={() => {
            const last = results.data?.at(-1);
            if (last) setCursors([...cursors, last.id]);
            setSelected(undefined);
          }}
        />
      )}
      {!!selected && (
        <CatalogAction
          label="Solicitar vínculo com o produto selecionado"
          disabled={busy}
          onPress={() =>
            void run(async () => {
              await commercialRpc('advertiser_request_catalog_link_v1', {
                advertiser_id: merchant.id,
                content_id: content,
                catalog_product_id: selected,
              });
              setSelected(undefined);
            }, 'Solicitação de vínculo enviada.')
          }
        />
      )}
    </>
  );
}
