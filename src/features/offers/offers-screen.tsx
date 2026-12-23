import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CouponCard } from '@/components/coupon-card';
import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { OfferCard } from '@/components/offer-card';
import { SectionTitle } from '@/components/section-title';
import { VisualSelector } from '@/components/visual-selector';
import { OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import { useBusinessNavigation } from '@/features/business/use-business-navigation';
import { useCatalogCity } from '@/features/location/catalog-city';
import { CatalogQueryState } from '@/components/catalog-query-state';
import { usePublicCatalogQuery } from '@/features/location/use-public-catalog-query';
import { addCards, projectCoupon } from '@/services/catalog/remote-projections';
import { commercialImageSource } from '@/services/catalog/public-api';
import { tokens } from '@/theme';

const TABS = ['Ofertas', 'Cupons'] as const;
const ALL = 'Todas';
type Filters = {
  category: string;
  subcategory: string;
  advertiser: string;
  advertiserId?: string;
  order: string;
};
const DEFAULT: Filters = {
  category: ALL,
  subcategory: ALL,
  advertiser: 'Todos',
  order: 'Validade',
};

export function OffersScreen() {
  const router = useRouter();
  const { aba } = useLocalSearchParams<{ aba?: string }>();
  const tab = aba === 'cupons' ? 'Cupons' : 'Ofertas';
  const { catalog: base, city } = useCatalogCity();
  const publication = useBusinessNavigation(city.id, false);
  const [perTab, setPerTab] = useState({ Ofertas: DEFAULT, Cupons: DEFAULT });
  const [expanded, setExpanded] = useState(false);
  const filters = perTab[tab];
  const [cursor, setCursor] = useState<{ tab: string; value: string }>();
  const update = (next: Filters) => {
    setCursor(undefined);
    setPerTab((current) => ({ ...current, [tab]: next }));
  };
  const remote = !!base.isRemote;
  const category = base.categories.find(({ name }) => name === filters.category);
  const subcategory = base.subcategories.find(
    ({ name, categoryId }) => name === filters.subcategory && categoryId === category?.id,
  );
  const params = {
    p_city_id: city.id,
    p_category_slug: category?.slug,
    p_advertiser_id: filters.advertiserId,
    p_subcategory_ids: subcategory ? [subcategory.id] : undefined,
    p_cursor: cursor?.tab === tab ? cursor.value : undefined,
  };
  const offerQuery = usePublicCatalogQuery(
    'list_offers_v1',
    {
      ...params,
      p_order:
        filters.order === 'Menor preço'
          ? 'price'
          : filters.order === 'Maior desconto'
            ? 'discount'
            : 'validity',
    },
    remote && tab === 'Ofertas',
  );
  const couponQuery = usePublicCatalogQuery('list_coupons_v1', params, remote && tab === 'Cupons');
  const query = tab === 'Ofertas' ? offerQuery : couponQuery;
  const catalog = remote
    ? {
        ...addCards(base, query.data?.items ?? []),
        coupons: tab === 'Cupons' ? (couponQuery.data?.items.map(projectCoupon) ?? []) : [],
      }
    : base;

  const rows =
    tab === 'Ofertas'
      ? catalog.promotionalOffers.map((offer) => ({
          ...offer,
          coupon: undefined,
          expires: offer.validUntil,
        }))
      : catalog.coupons.map((coupon) => ({
          id: coupon.id,
          categoryId: coupon.categoryId,
          subcategoryId: coupon.subcategoryId,
          advertiserName:
            catalog.establishments.find(({ id }) => id === coupon.establishmentId)?.name ?? '',
          expires: coupon.endsAt,
          coupon,
        }));
  const categories = catalog.categories.filter(
    ({ id }) => remote || rows.some((row) => row.categoryId === id),
  );
  const subcategories = catalog.subcategories.filter(
    ({ id, categoryId }) =>
      categories.some(
        (category) =>
          category.id === categoryId &&
          (filters.category === ALL || category.name === filters.category),
      ) &&
      (remote || rows.some((row) => row.subcategoryId === id)),
  );
  const advertisers = [...new Set(rows.map((row) => row.advertiserName).filter(Boolean))];
  const localResults = rows
    .filter(
      (row) =>
        (filters.category === ALL ||
          categories.some(({ id, name }) => id === row.categoryId && name === filters.category)) &&
        (filters.subcategory === ALL ||
          subcategories.some(
            ({ id, name }) => id === row.subcategoryId && name === filters.subcategory,
          )) &&
        (filters.advertiser === 'Todos' || row.advertiserName === filters.advertiser),
    )
    .sort((a, b) => {
      if (filters.order === 'Menor preço' && 'priceInCents' in a && 'priceInCents' in b)
        return a.priceInCents - b.priceInCents;
      if (filters.order === 'Maior desconto' && 'discountPercent' in a && 'discountPercent' in b)
        return b.discountPercent - a.discountPercent;
      return Date.parse(a.expires) - Date.parse(b.expires);
    });
  const visible = remote ? rows : localResults;
  const active = Object.keys(DEFAULT).some(
    (key) => filters[key as keyof Filters] !== DEFAULT[key as keyof Filters],
  );
  const date = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: city.timezone,
  });

  return (
    <CatalogScreen title="Ofertas e Cupons" subtitle={city.name + ' – ' + city.state} editorial>
      <CatalogAction
        label="Busca global"
        icon="search"
        tone="search"
        onPress={() => router.navigate('/busca')}
      />
      <VisualSelector
        options={TABS}
        label="Tipo de benefício"
        variant="tabs"
        selection={tab}
        onSelect={(value) => router.setParams({ aba: value === 'Cupons' ? 'cupons' : 'ofertas' })}
      />
      {(remote || rows.length > 0) && (
        <View style={styles.group}>
          <View style={styles.filterRow}>
            <CatalogAction
              label={expanded ? 'Ocultar filtros' : 'Filtros e ordenação'}
              tone="neutral"
              accessibilityState={{ expanded }}
              onPress={() => setExpanded(!expanded)}
            />
            {active && (
              <CatalogAction label="Limpar filtros" tone="text" onPress={() => update(DEFAULT)} />
            )}
          </View>
          {active && (
            <View style={styles.filterRow}>
              {filters.category !== ALL && (
                <CatalogAction
                  label={filters.category + ' ×'}
                  accessibilityLabel={'Remover categoria: ' + filters.category}
                  tone="neutral"
                  onPress={() => update({ ...filters, category: ALL, subcategory: ALL })}
                />
              )}
              {filters.subcategory !== ALL && (
                <CatalogAction
                  label={filters.subcategory + ' ×'}
                  accessibilityLabel={'Remover subcategoria: ' + filters.subcategory}
                  tone="neutral"
                  onPress={() => update({ ...filters, subcategory: ALL })}
                />
              )}
              {filters.advertiser !== 'Todos' && (
                <CatalogAction
                  label={filters.advertiser + ' ×'}
                  accessibilityLabel={'Remover anunciante: ' + filters.advertiser}
                  tone="neutral"
                  onPress={() =>
                    update({ ...filters, advertiser: 'Todos', advertiserId: undefined })
                  }
                />
              )}
              {filters.order !== DEFAULT.order && (
                <CatalogAction
                  label={filters.order + ' ×'}
                  accessibilityLabel={'Remover ordenação: ' + filters.order}
                  tone="neutral"
                  onPress={() => update({ ...filters, order: DEFAULT.order })}
                />
              )}
            </View>
          )}
          {expanded && (
            <>
              <Filter
                label="Categoria"
                options={[ALL, ...categories.map(({ name }) => name)]}
                value={filters.category}
                onSelect={(category) => update({ ...filters, category, subcategory: ALL })}
              />
              {subcategories.length > 0 && (
                <Filter
                  label="Subcategoria"
                  options={[ALL, ...new Set(subcategories.map(({ name }) => name))]}
                  value={filters.subcategory}
                  onSelect={(subcategory) => update({ ...filters, subcategory })}
                />
              )}
              {advertisers.length > 0 && (
                <Filter
                  label="Anunciante"
                  options={['Todos', ...advertisers]}
                  value={filters.advertiser}
                  onSelect={(advertiser) =>
                    update({
                      ...filters,
                      advertiser,
                      advertiserId: remote
                        ? catalog.establishments.find(({ name }) => name === advertiser)?.id
                        : undefined,
                    })
                  }
                />
              )}
              {tab === 'Ofertas' && (
                <Filter
                  label="Ordenar por"
                  options={['Validade', 'Menor preço', 'Maior desconto']}
                  value={filters.order}
                  onSelect={(order) => update({ ...filters, order })}
                />
              )}
            </>
          )}
        </View>
      )}
      <View style={styles.group}>
        <SectionTitle
          compact
          title={tab === 'Ofertas' ? 'Promoções vigentes' : 'Cupons vigentes'}
        />
        {remote && <CatalogQueryState query={query} />}
        {visible.length === 0 && (!remote || query.isSuccess) && (
          <CatalogEmpty
            message={
              rows.length
                ? 'Nenhum resultado com estes filtros.'
                : 'Nenhum conteúdo vigente neste segmento.'
            }
          />
        )}
        {visible.map((row) => {
          const validityLabel = 'Até ' + date.format(new Date(row.expires));
          if (row.coupon)
            return (
              <CouponCard
                key={row.id}
                onOpen={() => publication.coupon(row.id)}
                benefit={row.coupon.benefit}
                advertiser={row.advertiserName}
                conditions={row.coupon.conditions}
                validity={validityLabel}
              />
            );
          if ('priceInCents' in row)
            return (
              <OfferCard
                key={row.id}
                {...row}
                onOpen={() => publication.promotion(row.id)}
                validityLabel={validityLabel}
                photo={
                  row.mediaId
                    ? (commercialImageSource(row.mediaId) ??
                      OFFER_PHOTOS[row.mediaId] ??
                      PRODUCT_PHOTOS[row.mediaId])
                    : undefined
                }
              />
            );
          return null;
        })}
      </View>
      {remote && !!cursor && (
        <CatalogAction label="Primeira página" tone="text" onPress={() => setCursor(undefined)} />
      )}
      {remote && !!query.data?.page_info.next_cursor && (
        <CatalogAction
          label="Próxima página"
          tone="neutral"
          onPress={() => {
            const next = query.data?.page_info.next_cursor;
            if (next) setCursor({ tab, value: next });
          }}
        />
      )}
    </CatalogScreen>
  );
}

function Filter({
  label,
  options,
  value,
  onSelect,
}: {
  label: string;
  options: [string, ...string[]];
  value: string;
  onSelect: (value: string) => void;
}) {
  return (
    <View style={styles.group}>
      <Text style={styles.copy}>{label}</Text>
      <VisualSelector
        label={label}
        options={options}
        selection={value}
        variant="chips"
        onSelect={onSelect}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: tokens.spacing.sm },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  copy: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
