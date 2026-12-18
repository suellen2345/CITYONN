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
import { tokens } from '@/theme';

const TABS = ['Ofertas', 'Cupons'] as const;
const ALL = 'Todas';
type Filters = { category: string; subcategory: string; advertiser: string; order: string };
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
  const { catalog, city } = useCatalogCity();
  const publication = useBusinessNavigation(city.id, false);
  const [perTab, setPerTab] = useState({ Ofertas: DEFAULT, Cupons: DEFAULT });
  const [expanded, setExpanded] = useState(false);
  const filters = perTab[tab];
  const update = (next: Filters) => setPerTab((current) => ({ ...current, [tab]: next }));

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
  const categories = catalog.categories.filter(({ id }) =>
    rows.some((row) => row.categoryId === id),
  );
  const subcategories = catalog.subcategories.filter(
    ({ id, categoryId }) =>
      categories.some(
        (category) =>
          category.id === categoryId &&
          (filters.category === ALL || category.name === filters.category),
      ) && rows.some((row) => row.subcategoryId === id),
  );
  const advertisers = [...new Set(rows.map((row) => row.advertiserName).filter(Boolean))];
  const visible = rows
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
      {rows.length > 0 && (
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
                  onPress={() => update({ ...filters, advertiser: 'Todos' })}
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
                  onSelect={(advertiser) => update({ ...filters, advertiser })}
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
        {visible.length === 0 && (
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
                    ? (OFFER_PHOTOS[row.mediaId] ?? PRODUCT_PHOTOS[row.mediaId])
                    : undefined
                }
              />
            );
          return null;
        })}
      </View>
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
