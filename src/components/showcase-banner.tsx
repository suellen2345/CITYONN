import { StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { tokens } from '@/theme';
import { AppIcon, type AppIconName } from '@/components/app-icon';

import { CatalogAction } from './catalog-action';
import { CatalogPhoto } from './catalog-photo';

type ShowcaseBannerProps = {
  title: string;
  description: string;
  editorial?: boolean;
  icon?: AppIconName;
  photo?: ImageSourcePropType;
  tone?: 'brand' | 'events' | 'advertise';
  actionLabel?: string;
  actionTone?: 'dark' | 'yellow';
  onAction?: () => void;
};

export function ShowcaseBanner({
  title,
  description,
  editorial = false,
  icon,
  photo,
  tone = 'brand',
  actionLabel,
  actionTone = 'dark',
  onAction,
}: ShowcaseBannerProps) {
  return (
    <View
      style={[
        styles.banner,
        editorial && styles.editorial,
        tone === 'events' && styles.events,
        tone === 'advertise' && styles.advertise,
      ]}
    >
      <View style={styles.copy}>
        <Text
          accessibilityRole="header"
          style={[
            styles.title,
            editorial && styles.editorialTitle,
            tone === 'advertise' && styles.onAdvertise,
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.description,
            editorial && styles.editorialDescription,
            tone === 'advertise' && styles.onAdvertise,
          ]}
        >
          {description}
        </Text>
        {actionLabel && onAction && (
          <CatalogAction
            label={actionLabel}
            tone={actionTone === 'yellow' ? 'yellow' : 'neutral'}
            onPress={onAction}
          />
        )}
      </View>
      {photo ? (
        <CatalogPhoto source={photo} style={styles.photo} />
      ) : icon ? (
        <AppIcon
          name={icon}
          size={52}
          color={tone === 'advertise' ? tokens.colors.background : tokens.colors.textPrimary}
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
    backgroundColor: tokens.colors.primary,
    backgroundImage: tokens.gradients.brand,
  },
  editorial: {
    backgroundColor: tokens.colors.surface,
    backgroundImage: tokens.gradients.editorialBanner,
    borderColor: tokens.colors.border,
    borderWidth: 1,
  },
  editorialTitle: { fontSize: 20, fontWeight: '800', textTransform: 'uppercase' },
  editorialDescription: { color: tokens.colors.textSecondary },
  events: { backgroundColor: tokens.colors.events, backgroundImage: tokens.gradients.events },
  advertise: {
    backgroundColor: tokens.colors.attention,
    backgroundImage: tokens.gradients.advertise,
  },
  onAdvertise: { color: tokens.colors.background },
  copy: { flex: 1, alignItems: 'flex-start', gap: tokens.spacing.xs },
  title: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  description: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  photo: {
    width: tokens.sizes.offerTile,
    height: tokens.sizes.offerTile,
    borderRadius: tokens.radii.card,
  },
});
