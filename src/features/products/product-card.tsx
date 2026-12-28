import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { CatalogPhoto } from '@/components/catalog-photo';
import { PriceText } from '@/components/price-text';
import { catalogEnv } from '@/config/env';
import { OFFER_PHOTOS, PRODUCT_PHOTOS } from '@/constants/catalog-photos';
import type { ProductDestination, ProductDiscovery } from '@/services/catalog/product-discovery';
import { commercialImageSource } from '@/services/catalog/public-api';
import { tokens } from '@/theme';
import type { ProductIdentity } from '@/types';

export function productMedia(product: ProductDiscovery) {
  const media = product.kind === 'catalogo' ? product.product.media : product.listing.media;
  if (catalogEnv.mode === 'remote') return commercialImageSource(media?.id);
  const id = media?.id ?? (product.kind === 'catalogo' ? product.id : undefined);
  return id ? (PRODUCT_PHOTOS[id] ?? OFFER_PHOTOS[id]) : undefined;
}

export function productAttributes(identity: ProductIdentity) {
  return [
    identity.brand,
    identity.model,
    identity.variant,
    identity.quantity && identity.unit ? identity.quantity + ' ' + identity.unit : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function ProductCard({
  entry,
  onOpen,
  confirmation,
  promotion,
}: {
  entry: ProductDiscovery;
  confirmation?: string;
  promotion?: { previousPriceInCents: number; discountPercent: number; validity: string };
  onOpen: (destination: ProductDestination) => void;
}) {
  const grouped = entry.kind === 'catalogo';
  const name = grouped ? entry.product.name : entry.listing.name;
  const identity = grouped ? entry.product : entry.listing.identity;
  const price = grouped ? entry.lowest : entry.listing.effectivePriceInCents;
  const stale = !grouped && entry.listing.stale;
  const count = grouped ? (entry.establishmentCount ?? entry.quotes.length) : 0;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={'Ver produto: ' + name + (grouped ? '' : ' · ' + entry.advertiserName)}
      onPress={() => onOpen({ kind: entry.kind, id: entry.id })}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <CatalogPhoto
        source={productMedia(entry)}
        fallbackIcon="basket"
        resizeMode="contain"
        style={styles.photo}
      />
      <View style={styles.body}>
        <Text style={styles.title}>{name}</Text>
        <Text style={styles.copy}>{productAttributes(identity)}</Text>
        {!grouped && <Text style={styles.copy}>{entry.advertiserName}</Text>}
        {price !== undefined &&
          (stale ? (
            <Text style={styles.copy}>
              Último valor informado:{' '}
              {(price / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </Text>
          ) : (
            <View style={styles.price}>
              {grouped && count > 1 && <Text style={styles.copy}>A partir de</Text>}
              <PriceText priceInCents={price} tone={promotion ? 'offer' : 'default'} />
            </View>
          ))}
        {!!promotion && !stale && (
          <View style={styles.price}>
            <PriceText priceInCents={promotion.previousPriceInCents} tone="previous" />
            <Text style={styles.copy}>
              -{promotion.discountPercent}% · Até {promotion.validity}
            </Text>
          </View>
        )}
        {!!confirmation && <Text style={styles.copy}>{confirmation}</Text>}
        {grouped && (
          <Text style={styles.copy}>
            {count
              ? count +
                (count === 1
                  ? ' estabelecimento com preço atualizado'
                  : ' estabelecimentos com preço atualizado')
              : 'Sem preços atualizados'}
          </Text>
        )}
        {stale && <Text style={styles.warning}>Preço desatualizado</Text>}
      </View>
      <AppIcon name="chevron-right" size={16} color={tokens.colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    padding: tokens.spacing.md,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.card,
  },
  pressed: { opacity: tokens.interaction.pressedOpacity },
  body: { flex: 1, minWidth: 0, gap: tokens.spacing.xs },
  photo: {
    width: tokens.sizes.bottomBar,
    height: tokens.sizes.bottomBar,
    borderRadius: tokens.radii.button,
    backgroundColor: tokens.colors.elevated,
  },
  title: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  copy: { ...tokens.typography.secondary, color: tokens.colors.textSecondary },
  warning: { ...tokens.typography.secondary, color: tokens.colors.attention },
  price: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: tokens.spacing.xs },
});
