import { AppIcon, type AppIconName } from '@/components/app-icon';
import { CatalogAction } from '@/components/catalog-action';
import { tokens } from '@/theme';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { kindLabels, type ContentKind } from './merchant-content';
import { MerchantMedia } from './merchant-media';

export const publicationKinds = {
  product_listing: {
    icon: 'basket',
    description: 'Algo que você vende',
    example: 'Café moído de 500 g',
  },
  service_listing: {
    icon: 'briefcase',
    description: 'Um trabalho que você realiza',
    example: 'Instalação de ar-condicionado',
  },
  promotion: {
    icon: 'percent',
    description: 'Um preço especial por um período',
    example: 'Corte de cabelo por R$ 35 neste sábado',
  },
  coupon: {
    icon: 'ticket',
    description: 'Um desconto ou benefício',
    example: '10% de desconto na primeira visita',
  },
  event: {
    icon: 'calendar',
    description: 'Um acontecimento com data marcada',
    example: 'Feira de artesanato no domingo',
  },
} satisfies Record<ContentKind, { icon: AppIconName; description: string; example: string }>;

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export function publicationPrice(cents: number) {
  return currency.format(cents / 100);
}

export function PublicationPhoto({
  kind,
  media,
  large = false,
}: {
  kind: ContentKind;
  media?: string | null;
  large?: boolean;
}) {
  const size = large ? styles.hero : styles.thumbnail;
  const fallback = (
    <View style={[size, styles.symbol]} aria-hidden>
      <AppIcon
        name={publicationKinds[kind].icon}
        size={large ? 36 : 26}
        color={tokens.colors.accentText}
      />
    </View>
  );
  return media ? (
    <MerchantMedia key={media} media={media} fallback={fallback} style={size} />
  ) : (
    fallback
  );
}

export function PublicationOption({ kind, onPress }: { kind: ContentKind; onPress: () => void }) {
  const item = publicationKinds[kind];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.option, pressed && styles.pressed]}
    >
      <PublicationPhoto kind={kind} />
      <View style={styles.details}>
        <Text style={styles.title}>{kindLabels[kind]}</Text>
        <Text style={styles.copy}>{item.description}</Text>
        <Text style={styles.example}>{item.example}</Text>
      </View>
      <AppIcon name="chevron-right" color={tokens.colors.textMuted} />
    </Pressable>
  );
}

export function PublicationChips<T extends string>({
  items,
  value,
  onChange,
  disabled,
}: {
  items: { id: T; name: string; icon?: AppIconName }[];
  value: T;
  onChange: (id: T) => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.chips}>
      {items.map((item) => (
        <CatalogAction
          key={item.id}
          icon={item.icon}
          label={item.name}
          tone={value === item.id ? 'selected' : 'neutral'}
          accessibilityState={{ selected: value === item.id }}
          disabled={disabled}
          onPress={() => onChange(item.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.card,
  },
  pressed: { opacity: tokens.interaction.pressedOpacity },
  details: { flex: 1, gap: tokens.spacing.xs },
  title: { ...tokens.typography.section, color: tokens.colors.textPrimary },
  copy: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  example: { ...tokens.typography.secondary, color: tokens.colors.textMuted },
  thumbnail: {
    width: tokens.sizes.bottomBar,
    height: tokens.sizes.bottomBar,
    borderRadius: tokens.radii.field,
  },
  hero: { width: '100%', height: tokens.sizes.offerTile * 2, borderRadius: tokens.radii.card },
  symbol: {
    backgroundColor: tokens.colors.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
});
