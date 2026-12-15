import { StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { tokens } from '@/theme';
import { AppIcon, type AppIconName } from '@/components/app-icon';

import { CatalogPhoto } from './catalog-photo';

type ShowcaseBannerProps = {
  title: string;
  description: string;
  icon?: AppIconName;
  photo?: ImageSourcePropType;
  tone?: 'brand' | 'events' | 'advertise';
  actionLabel?: string;
  actionTone?: 'dark' | 'yellow';
};

export function ShowcaseBanner({
  title,
  description,
  icon,
  photo,
  tone = 'brand',
  actionLabel,
  actionTone = 'dark',
}: ShowcaseBannerProps) {
  return (
    <View
      style={[
        styles.banner,
        tone === 'events' && styles.events,
        tone === 'advertise' && styles.advertise,
      ]}
    >
      <View style={styles.copy}>
        <Text
          accessibilityRole="header"
          style={[styles.title, tone === 'advertise' && styles.onAdvertise]}
        >
          {title}
        </Text>
        <Text style={[styles.description, tone === 'advertise' && styles.onAdvertise]}>
          {description}
        </Text>
        {actionLabel && (
          <Text style={[styles.action, actionTone === 'yellow' && styles.yellowAction]}>
            {actionLabel}
          </Text>
        )}
      </View>
      {photo ? (
        <CatalogPhoto source={photo} style={styles.photo} />
      ) : icon ? (
        <AppIcon
          name={icon}
          size={52}
          color={tone === 'advertise' ? tokens.colors.background : tokens.colors.text}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    padding: tokens.spacing.lg,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.brand,
    backgroundImage: tokens.gradients.brand,
  },
  events: { backgroundColor: tokens.colors.events, backgroundImage: tokens.gradients.events },
  advertise: { backgroundColor: tokens.colors.coupon, backgroundImage: tokens.gradients.advertise },
  onAdvertise: { color: tokens.colors.background },
  copy: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.xs },
  title: { ...tokens.typography.heading, color: tokens.colors.text },
  description: { ...tokens.typography.body, color: tokens.colors.text },
  photo: {
    width: tokens.sizes.offerTile,
    height: tokens.sizes.offerTile,
    borderRadius: tokens.radii.card,
  },
  action: {
    ...tokens.typography.emphasis,
    backgroundColor: tokens.colors.background,
    color: tokens.colors.text,
    borderRadius: tokens.radii.pill,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    marginTop: tokens.spacing.xs,
  },
  yellowAction: { backgroundColor: tokens.colors.coupon, color: tokens.colors.background },
});
