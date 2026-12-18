import { StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { AppIcon, type AppIconName } from '@/components/app-icon';
import { CatalogPhoto } from '@/components/catalog-photo';
import { CatalogEmpty, CatalogScreen } from '@/components/catalog-screen';
import { tokens } from '@/theme';

export function PublicationUnavailable({ title }: { title: string }) {
  return (
    <CatalogScreen title={title} showBack editorial>
      <CatalogEmpty message="Esta publicação não está disponível na cidade selecionada." />
    </CatalogScreen>
  );
}

export function PublicationMedia({
  source,
  icon,
}: {
  source?: ImageSourcePropType;
  icon: AppIconName;
}) {
  return source ? (
    <CatalogPhoto source={source} fallbackIcon={icon} style={styles.hero} />
  ) : (
    <View aria-hidden style={styles.symbol}>
      <AppIcon name={icon} color={tokens.colors.accentText} />
    </View>
  );
}

export function PublicationLine({ label, value }: { label: string; value?: string }) {
  return value ? (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.copy}>{value}</Text>
    </View>
  ) : null;
}

export function publicationDate(value: string, timeZone: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  }).format(new Date(value));
}

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    height: tokens.sizes.offerTile * 2,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.card,
  },
  symbol: {
    width: tokens.sizes.bottomBar,
    height: tokens.sizes.bottomBar,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.card,
  },
  group: { gap: tokens.spacing.xs },
  label: { ...tokens.typography.emphasis, color: tokens.colors.textPrimary },
  copy: { ...tokens.typography.body, color: tokens.colors.textSecondary },
});
