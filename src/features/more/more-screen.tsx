import { useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CatalogScreen } from '@/components/catalog-screen';
import { AppIcon, type AppIconName } from '@/components/app-icon';
import { useCatalogCity } from '@/features/location/catalog-city';
import { tokens } from '@/theme';

const MENU_ITEMS: readonly { label: string; icon: AppIconName; href?: Href }[] = [
  { label: 'Anuncie sua empresa', icon: 'megaphone', href: '/cadastro-de-empresa' },
  {
    label: 'Cupons de Desconto',
    icon: 'ticket',
    href: { pathname: '/ofertas-e-cupons', params: { aba: 'cupons' } },
  },
  { label: 'Notificações', icon: 'bell' },
  { label: 'Ajuda e Suporte', icon: 'circle-help', href: '/ajuda-e-suporte' },
  { label: 'Sobre o CITYONN', icon: 'info', href: '/sobre' },
];

export function MoreScreen() {
  const router = useRouter();
  const { city } = useCatalogCity();

  return (
    <CatalogScreen title="Mais" editorial>
      <View style={styles.profile}>
        <View aria-hidden style={styles.avatar}>
          <Text aria-hidden style={styles.initial}>
            V
          </Text>
        </View>
        <View style={styles.profileCopy}>
          <Text style={styles.name}>Visitante</Text>
          <Text style={styles.city}>
            {city.name} - {city.state}
          </Text>
        </View>
      </View>

      <View style={styles.menu}>
        {MENU_ITEMS.map(({ label, icon, href }, index) => {
          const row = [styles.row, index > 0 && styles.divider];
          const content = (
            <>
              <View style={styles.badge} aria-hidden>
                <AppIcon name={icon} size={22} color={tokens.colors.primary} />
              </View>
              <Text style={styles.label}>{label}</Text>
              {href ? (
                <AppIcon name="chevron-right" size={18} color={tokens.colors.textMuted} />
              ) : (
                <Text style={styles.unavailable}>Indisponível</Text>
              )}
            </>
          );
          if (!href)
            return (
              <View key={label} style={row}>
                {content}
              </View>
            );
          return (
            <Pressable
              key={label}
              accessibilityRole="link"
              style={row}
              onPress={() => {
                if (typeof href === 'string') router.push(href);
                else router.navigate(href);
              }}
            >
              {content}
            </Pressable>
          );
        })}
      </View>
    </CatalogScreen>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
  },
  avatar: {
    width: tokens.sizes.bottomBar,
    height: tokens.sizes.bottomBar,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.elevated,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  profileCopy: { flex: 1, gap: tokens.spacing.xs },
  name: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  initial: { ...tokens.typography.emphasis, color: tokens.colors.brandAccent },
  city: { ...tokens.typography.body, color: tokens.colors.textMuted },
  menu: {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.card,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    overflow: 'hidden',
  },
  divider: { borderTopWidth: 1, borderTopColor: tokens.colors.border },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    minHeight: tokens.sizes.touchTarget,
    padding: tokens.spacing.cardPadding,
  },
  unavailable: { ...tokens.typography.caption, color: tokens.colors.textMuted },
  badge: {
    width: tokens.sizes.brandMark,
    height: tokens.sizes.brandMark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...tokens.typography.emphasis, flex: 1, color: tokens.colors.textPrimary },
});
