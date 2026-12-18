import { Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { tokens } from '@/theme';

import { AppIcon } from './app-icon';
import { formatPrice, PriceText } from './price-text';
import { CatalogPhoto } from './catalog-photo';

type OfferCardProps = {
  title: string;
  onOpen?: () => void;
  priceInCents?: number;
  advertiserName?: string;
  previousPriceInCents?: number;
  discountPercent?: number;
  validityLabel?: string;
  pricePrefix?: string;
  photo?: ImageSourcePropType;
  variant?: 'row' | 'tile' | 'preview' | 'editorial';
};

export function OfferCard({
  title,
  priceInCents,
  advertiserName,
  previousPriceInCents,
  discountPercent,
  validityLabel,
  pricePrefix,
  photo,
  variant = 'row',
  onOpen,
}: OfferCardProps) {
  const tile = variant === 'tile';
  const editorial = variant === 'editorial';
  const preview = variant === 'preview' || editorial;
  const Card = onOpen ? Pressable : View;
  const showPreviousPrice =
    previousPriceInCents !== undefined && previousPriceInCents > (priceInCents ?? Infinity);
  const accessibilityLabel = onOpen
    ? [
        'Ver promoção: ' + title,
        advertiserName,
        showPreviousPrice && 'Preço anterior: ' + formatPrice(previousPriceInCents),
        priceInCents === undefined
          ? 'Sob consulta'
          : ['Preço da oferta:', pricePrefix, formatPrice(priceInCents)].filter(Boolean).join(' '),
        discountPercent !== undefined && discountPercent + '% de desconto',
        validityLabel,
      ]
        .filter(Boolean)
        .join('. ')
    : undefined;
  return (
    <Card
      onPress={onOpen}
      accessibilityRole={onOpen ? 'link' : undefined}
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.card,
        tile && styles.tile,
        preview && styles.preview,
        editorial && styles.editorial,
      ]}
    >
      <View
        style={[
          styles.media,
          !!photo && !tile && !preview && styles.rowPhoto,
          tile && styles.tileMedia,
          preview && styles.previewMedia,
          editorial && styles.editorialMedia,
        ]}
        aria-hidden
      >
        {photo ? (
          <CatalogPhoto source={photo} fallbackIcon="ticket" style={styles.photo} />
        ) : (
          <AppIcon name="ticket" color={tokens.colors.textSecondary} />
        )}
      </View>
      <View aria-hidden={!!onOpen} style={preview || tile ? styles.tileDetails : styles.details}>
        <Text style={tile ? styles.tileTitle : styles.title}>{title}</Text>
        {advertiserName && <Text style={styles.secondary}>{advertiserName}</Text>}
        <View style={styles.prices}>
          {showPreviousPrice && <PriceText priceInCents={previousPriceInCents} tone="previous" />}
          {!!pricePrefix && <Text style={styles.secondary}>{pricePrefix}</Text>}
          {priceInCents === undefined ? (
            <Text style={styles.secondary}>Sob consulta</Text>
          ) : (
            <PriceText priceInCents={priceInCents} tone="offer" />
          )}
        </View>
        {validityLabel && <Text style={styles.secondary}>{validityLabel}</Text>}
      </View>
      {discountPercent !== undefined && (
        <Text
          aria-hidden={!!onOpen}
          style={[styles.discount, tile && styles.tileDiscount, preview && styles.imageDiscount]}
        >
          -{discountPercent}%
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: tokens.colors.card,
    borderRadius: tokens.radii.card,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
  },
  media: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.elevated,
    borderRadius: tokens.radii.button,
    height: tokens.sizes.touchTarget,
    width: tokens.sizes.touchTarget,
    overflow: 'hidden',
  },
  rowPhoto: { width: tokens.sizes.brandMarkLarge, height: tokens.sizes.brandMarkLarge },
  photo: { width: '100%', height: '100%' },
  tile: {
    flex: 1,
    flexDirection: 'column',
    flexWrap: 'nowrap',
    alignItems: 'stretch',
    gap: tokens.spacing.sm,
    padding: tokens.spacing.sm,
  },
  preview: {
    flex: 1,
    flexDirection: 'column',
    flexWrap: 'nowrap',
    alignItems: 'stretch',
    borderWidth: 0,
    gap: tokens.spacing.sm,
    padding: tokens.spacing.sm,
  },
  previewMedia: { width: '100%', height: tokens.sizes.offerTile },
  editorial: { padding: tokens.spacing.md, backgroundColor: tokens.colors.elevated },
  editorialMedia: { height: tokens.sizes.bottomBar * 2 },
  imageDiscount: {
    position: 'absolute',
    top: tokens.spacing.md,
    right: tokens.spacing.md,
    backgroundColor: tokens.colors.background,
    color: tokens.colors.onPrimary,
  },
  tileMedia: { width: '100%', height: tokens.sizes.bottomBar },
  prices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: tokens.spacing.sm,
    rowGap: tokens.spacing.xs,
  },
  tileDetails: { gap: tokens.spacing.xs },
  tileTitle: { ...tokens.typography.caption, color: tokens.colors.textPrimary },
  details: { flex: 1, gap: tokens.spacing.xs, minWidth: 0 },
  title: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  secondary: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  tileDiscount: { alignSelf: 'flex-start' },
  discount: {
    ...tokens.typography.caption,
    backgroundColor: tokens.colors.primary,
    color: tokens.colors.textPrimary,
    borderRadius: tokens.radii.pill,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: tokens.spacing.xs,
  },
});
