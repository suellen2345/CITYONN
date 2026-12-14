import { StyleSheet, Text, View } from 'react-native';

import { CatalogScreen } from '@/components/catalog-screen';
import { AppIcon, type AppIconName } from '@/components/app-icon';
import { useLaunchCatalogData } from '@/hooks/use-launch-catalog';
import { tokens } from '@/theme';

const MENU_ITEMS = [
  { label: 'Anuncie sua empresa', icon: 'megaphone' },
  { label: 'Cupons de Desconto', icon: 'ticket' },
  { label: 'Notificações', icon: 'bell' },
  { label: 'Ajuda e Suporte', icon: 'circle-help' },
  { label: 'Sobre o CITYONN', icon: 'info' },
] as const satisfies readonly { label: string; icon: AppIconName }[];

export function MoreScreen() {
  const data = useLaunchCatalogData();

  return (
    <CatalogScreen title="Mais">
      <View style={styles.profile}>
        <View aria-hidden style={styles.avatar}>
          <Text aria-hidden style={styles.initial}>
            V
          </Text>
        </View>
        <View style={styles.profileCopy}>
          <Text style={styles.name}>Visitante</Text>
          {data && (
            <Text style={styles.city}>
              {data.city.name} - {data.city.state}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.menu}>
        {MENU_ITEMS.map(({ label, icon }) => (
          <View key={label} style={styles.row}>
            <View style={styles.badge} aria-hidden>
              <AppIcon name={icon} size={20} color={tokens.colors.text} />
            </View>
            <Text style={styles.label}>{label}</Text>
            <AppIcon name="chevron-right" size={18} color={tokens.colors.textMuted} />
          </View>
        ))}
      </View>
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    padding: tokens.spacing.lg,
    borderRadius: tokens.radii.card,
    backgroundColor: tokens.colors.surface,
  },
  avatar: {
    width: tokens.sizes.bottomBar,
    height: tokens.sizes.bottomBar,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.brand,
    backgroundImage: tokens.gradients.brand,
  },
  profileCopy: { flex: 1, gap: tokens.spacing.xs },
  name: { ...tokens.typography.heading, color: tokens.colors.text },
  initial: { ...tokens.typography.emphasis, color: tokens.colors.text },
  city: { ...tokens.typography.body, color: tokens.colors.textMuted },
  menu: { gap: StyleSheet.hairlineWidth, borderRadius: tokens.radii.card, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    minHeight: tokens.sizes.touchTarget,
    padding: tokens.spacing.md,
    backgroundColor: tokens.colors.surface,
  },
  badge: {
    width: tokens.sizes.brandMark,
    height: tokens.sizes.brandMark,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.spacing.sm,
    backgroundColor: tokens.colors.background,
  },
  label: { ...tokens.typography.emphasis, flex: 1, color: tokens.colors.text },
});
