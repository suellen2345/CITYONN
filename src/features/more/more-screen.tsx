import { StyleSheet, Text, View } from 'react-native';

import { CatalogScreen } from '@/components/catalog-screen';
import { useLaunchCatalogData } from '@/hooks/use-launch-catalog';
import { tokens } from '@/theme';

const MENU_ITEMS = [
  { label: 'Anuncie sua empresa', symbol: '◁' },
  { label: 'Cupons de Desconto', symbol: '%' },
  { label: 'Notificações', symbol: '♢' },
  { label: 'Ajuda e Suporte', symbol: '?' },
  { label: 'Sobre o CITYONN', symbol: 'ⓘ' },
];

export function MoreScreen() {
  const data = useLaunchCatalogData();

  return (
    <CatalogScreen title="Mais">
      <View style={styles.profile}>
        <View aria-hidden style={styles.avatar}>
          <Text aria-hidden style={styles.icon}>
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
        {MENU_ITEMS.map(({ label, symbol }) => (
          <View key={label} style={styles.row}>
            <View style={styles.badge} aria-hidden>
              <Text aria-hidden style={styles.icon}>
                {symbol}
              </Text>
            </View>
            <Text style={styles.label}>{label}</Text>
            <Text aria-hidden style={styles.chevron}>
              ›
            </Text>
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
  icon: { ...tokens.typography.emphasis, color: tokens.colors.text },
  label: { ...tokens.typography.emphasis, flex: 1, color: tokens.colors.text },
  chevron: { ...tokens.typography.heading, color: tokens.colors.textMuted },
});
