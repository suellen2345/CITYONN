import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { CatalogAction } from '@/components/catalog-action';
import { CatalogEmpty } from '@/components/catalog-screen';
import { SearchField } from '@/components/search-field';
import { VisualSelector, webSelectorScrollbar } from '@/components/visual-selector';
import { tokens } from '@/theme';

import type { CategoryContent } from './category-content';
import {
  EMPTY_FILTERS,
  filterCategory,
  filterScope,
  parsePrice,
  type EventPeriod,
  type Filters,
  type Segment,
} from './category-filters';

export const SEGMENT_LABELS = {
  commerce: {
    overview: 'Visão geral',
    profiles: 'Lojas',
    products: 'Produtos',
    offers: 'Ofertas',
    services: 'Serviços',
  },
  food: {
    overview: 'Visão geral',
    profiles: 'Locais',
    products: 'Pratos',
    offers: 'Ofertas',
    services: 'Serviços',
  },
  services: {
    overview: 'Visão geral',
    profiles: 'Prestadores',
    products: 'Produtos',
    offers: 'Ofertas',
    services: 'Serviços',
  },
  events: {},
};
const PERIODS: Record<EventPeriod, string> = {
  upcoming: 'Próximos',
  today: 'Hoje',
  weekend: 'Fim de semana',
  week: 'Próximos 7 dias',
};
const MODES = { fixed: 'Preço fixo', from: 'A partir de', quote: 'Sob consulta' };
const ATTENDANCE = { onsite: 'Presencial', home: 'Em domicílio', remote: 'Remoto' };

export function CategoryControls({
  content,
  timezone,
  remote = false,
  children,
}: {
  content: CategoryContent;
  timezone: string;
  remote?: boolean;
  children: (
    content: CategoryContent,
    segment: Segment,
    onSegment: (segment: Segment) => void,
    filters?: Filters,
  ) => ReactNode;
}) {
  const isEvents = content.category.model === 'events';
  const [selected, setSegment] = useState<Segment>(isEvents ? 'events' : 'overview');
  const [shared, setShared] = useState({ query: '', subcategories: [] as readonly string[] });
  const [specific, setSpecific] = useState<Partial<Record<Segment, Partial<Filters>>>>({});
  const [expanded, setExpanded] = useState(false);
  const groups = ['profiles', 'products', 'offers', 'services'] as const;
  const available = groups.filter((group) => content[group].length > 0);
  const segment =
    selected === 'events' ||
    selected === 'overview' ||
    available.some((group) => group === selected)
      ? selected
      : 'overview';
  const labels: Partial<Record<Segment, string>> = SEGMENT_LABELS[content.category.model];
  const filters = { ...shared, ...specific[segment] };
  const scope = filterScope(segment);
  const patch = (next: Partial<Filters>) =>
    setSpecific((current) => ({
      ...current,
      [segment]: { ...current[segment], ...next },
    }));
  const reset = () => {
    setShared(EMPTY_FILTERS);
    setSpecific({});
  };
  const data = remote
    ? content
    : filterCategory(content, filters, segment, timezone, content.projectedAt);
  const count =
    segment === 'overview'
      ? groups.reduce((sum, group) => sum + data[group].length, 0)
      : data[segment].length;
  const hasContent = isEvents ? content.events.length > 0 : available.length > 0;
  const showPricing =
    scope.priced &&
    (segment === 'overview'
      ? content.products.length + content.services.length + content.offers.length > 0
      : true);
  const showPromotions = scope.promotions && content.offers.length > 0;
  const serviceModes = Object.entries(MODES).filter(([id]) =>
    content.services.some((item) => item.priceMode === id),
  );
  const attendance = Object.entries(ATTENDANCE).filter(([id]) =>
    content.services.some((item) => item.attendance?.some((mode) => mode === id)),
  );
  const advertiserIds = new Set(
    segment === 'overview' || segment === 'profiles'
      ? content.profiles.map(({ id }) => id)
      : segment === 'products'
        ? content.products.map(({ establishmentId }) => establishmentId)
        : segment === 'services'
          ? content.services.map(({ establishmentId }) => establishmentId)
          : content.offers.map(({ advertiserId }) => advertiserId),
  );
  const advertisers = content.profiles.filter(({ id }) => advertiserIds.has(id));
  const showFree = isEvents && content.events.some((event) => event.access === 'free');
  const hasDetails =
    content.subcategories.length > 0 ||
    showPricing ||
    showPromotions ||
    advertisers.length > 1 ||
    showFree;
  const invalidRange =
    [filters.min, filters.max].some(
      (value) => !!value?.trim() && parsePrice(value) === undefined,
    ) || (parsePrice(filters.min) ?? 0) > (parsePrice(filters.max) ?? Infinity);
  const active = [
    ...content.subcategories
      .filter(({ id }) => filters.subcategories.includes(id))
      .map(({ id, name }) => [name, () => toggleSub(id)] as const),
    ...(filters.advertiser
      ? [
          [
            content.profiles.find(({ id }) => id === filters.advertiser)?.name ?? 'Anunciante',
            () => patch({ advertiser: undefined }),
          ] as const,
        ]
      : []),
    ...(filters.min || filters.max
      ? [
          [
            ['Faixa', filters.min && 'de R$ ' + filters.min, filters.max && 'até R$ ' + filters.max]
              .filter(Boolean)
              .join(' '),
            () => patch({ min: undefined, max: undefined }),
          ] as const,
        ]
      : []),
    ...(filters.onlyOffers
      ? [['Somente ofertas', () => patch({ onlyOffers: false })] as const]
      : []),
    ...(filters.priceMode
      ? [
          [
            serviceModes.find(([id]) => id === filters.priceMode)?.[1] ?? 'Modalidade',
            () => patch({ priceMode: undefined }),
          ] as const,
        ]
      : []),
    ...(filters.attendance
      ? [
          [
            attendance.find(([id]) => id === filters.attendance)?.[1] ?? 'Atendimento',
            () => patch({ attendance: undefined }),
          ] as const,
        ]
      : []),
    ...(filters.order ? [['Menor preço', () => patch({ order: false })] as const] : []),
    ...(filters.period && filters.period !== 'upcoming'
      ? [[PERIODS[filters.period], () => patch({ period: 'upcoming' })] as const]
      : []),
    ...(filters.free ? [['Entrada gratuita', () => patch({ free: false })] as const] : []),
  ];
  function toggleSub(id: string) {
    setShared((current) => ({
      ...current,
      subcategories: current.subcategories.includes(id)
        ? current.subcategories.filter((value) => value !== id)
        : [...current.subcategories, id],
    }));
  }
  if (!hasContent && (!remote || !isEvents)) return children(content, segment, setSegment);
  return (
    <>
      <View style={styles.row}>
        <View style={styles.field}>
          <SearchField
            value={shared.query}
            onClear={() => setShared((current) => ({ ...current, query: '' }))}
            onChangeText={(query) => setShared((current) => ({ ...current, query }))}
            accessibilityLabel="Buscar nesta categoria"
            placeholder="Buscar na categoria"
          />
        </View>
        {hasDetails && (
          <CatalogAction
            label={expanded ? 'Fechar filtros' : 'Filtros'}
            tone="neutral"
            accessibilityState={{ expanded }}
            onPress={() => setExpanded(!expanded)}
          />
        )}
      </View>
      {!isEvents && available.length > 1 && (
        <VisualSelector
          label="Conteúdo da categoria"
          horizontal
          variant="chips"
          options={[labels.overview ?? 'Visão geral', ...available.map((id) => labels[id] ?? id)]}
          selection={labels[segment] ?? segment}
          onSelect={(label) =>
            setSegment(available.find((id) => (labels[id] ?? id) === label) ?? 'overview')
          }
        />
      )}
      {isEvents && (
        <VisualSelector
          label="Período da agenda"
          horizontal
          variant="chips"
          options={[
            PERIODS.upcoming,
            ...Object.values(PERIODS).filter((label) => label !== PERIODS.upcoming),
          ]}
          selection={PERIODS[filters.period ?? 'upcoming']}
          onSelect={(label) =>
            patch({
              period:
                (Object.keys(PERIODS) as EventPeriod[]).find((id) => PERIODS[id] === label) ??
                'upcoming',
            })
          }
        />
      )}
      {active.length > 0 && (
        <View style={styles.activeFilters}>
          <Strip>
            {active.map(([label, remove], index) => (
              <CatalogAction
                key={label + index}
                label={label + ' ×'}
                accessibilityLabel={'Remover filtro: ' + label}
                tone="neutral"
                onPress={remove}
              />
            ))}
          </Strip>
          <CatalogAction label="Limpar todos" tone="text" style={styles.inline} onPress={reset} />
        </View>
      )}
      {expanded && (
        <View style={styles.panel}>
          {content.subcategories.length > 0 && (
            <>
              <Text style={styles.text}>Subcategorias</Text>
              <View style={styles.rowWrap}>
                <Toggle
                  label="Todas"
                  selected={!filters.subcategories.length}
                  onPress={() => setShared((current) => ({ ...current, subcategories: [] }))}
                />
                {content.subcategories.map(({ id, name }) => (
                  <Toggle
                    key={id}
                    label={name}
                    selected={filters.subcategories.includes(id)}
                    onPress={() => toggleSub(id)}
                  />
                ))}
              </View>
            </>
          )}
          {!isEvents && advertisers.length > 1 && (
            <Choices
              label="Anunciante"
              options={advertisers.map(({ id, name }) => [id, name])}
              value={filters.advertiser}
              onChange={(advertiser) => patch({ advertiser })}
            />
          )}
          {scope.services && serviceModes.length > 0 && (
            <Choices
              label="Modalidade de preço"
              options={serviceModes}
              value={filters.priceMode}
              onChange={(priceMode) => patch({ priceMode })}
            />
          )}
          {scope.services && attendance.length > 0 && (
            <Choices
              label="Atendimento"
              options={attendance}
              value={filters.attendance}
              onChange={(attendance) => patch({ attendance })}
            />
          )}
          {showPricing && (
            <>
              <Text style={styles.text}>Faixa de preço</Text>
              <View style={styles.row}>
                <TextInput
                  accessibilityLabel="Preço mínimo"
                  placeholder="Mínimo (R$)"
                  placeholderTextColor={tokens.colors.textSecondary}
                  keyboardType="decimal-pad"
                  style={styles.input}
                  value={filters.min ?? ''}
                  onChangeText={(min) => patch({ min })}
                />
                <TextInput
                  accessibilityLabel="Preço máximo"
                  placeholder="Máximo (R$)"
                  placeholderTextColor={tokens.colors.textSecondary}
                  keyboardType="decimal-pad"
                  style={styles.input}
                  value={filters.max ?? ''}
                  onChangeText={(max) => patch({ max })}
                />
              </View>
            </>
          )}
          {showPromotions && (
            <Toggle
              label="Somente ofertas"
              selected={!!filters.onlyOffers}
              onPress={() => patch({ onlyOffers: !filters.onlyOffers })}
            />
          )}
          {scope.order && (
            <Toggle
              label="Ordenar por menor preço"
              selected={!!filters.order}
              onPress={() => patch({ order: !filters.order })}
            />
          )}
          {showFree && (
            <Toggle
              label="Entrada gratuita"
              selected={!!filters.free}
              onPress={() => patch({ free: !filters.free })}
            />
          )}
        </View>
      )}
      {invalidRange ? (
        <CatalogEmpty message="Informe uma faixa de preço válida." />
      ) : remote || count ? (
        children(data, segment, setSegment, remote ? filters : undefined)
      ) : (
        <CatalogEmpty
          message={
            shared.query.trim()
              ? 'Nenhum resultado para esta busca na categoria.'
              : 'Nenhum resultado com os filtros selecionados.'
          }
        />
      )}
    </>
  );
}

function Choices({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: [string, string][];
  value?: string;
  onChange: (value?: string) => void;
}) {
  return (
    <View style={styles.group}>
      <Text style={styles.text}>{label}</Text>
      <VisualSelector
        label={label}
        variant="chips"
        options={['Todos', ...options.map(([, name]) => name)]}
        selection={options.find(([id]) => id === value)?.[1] ?? 'Todos'}
        onSelect={(name) => onChange(options.find(([, option]) => option === name)?.[0])}
      />
    </View>
  );
}

function Strip({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      horizontal
      style={webSelectorScrollbar}
      contentContainerStyle={styles.strip}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

function Toggle({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <CatalogAction
      label={label}
      tone={selected ? 'selected' : 'neutral'}
      accessibilityState={{ selected }}
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  field: { flex: 1, minWidth: 0 },
  group: { gap: tokens.spacing.sm },
  strip: { gap: tokens.spacing.sm, paddingBottom: tokens.spacing.xs },
  activeFilters: { flexDirection: 'row', gap: tokens.spacing.sm, alignItems: 'center' },
  panel: {
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.card,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: tokens.sizes.touchTarget,
    backgroundColor: tokens.colors.elevated,
    borderRadius: tokens.radii.button,
    paddingHorizontal: tokens.spacing.sm,
    color: tokens.colors.textPrimary,
    ...tokens.typography.body,
  },
  inline: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  text: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
});
