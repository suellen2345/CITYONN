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
    <CatalogScreen title="Mais">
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
        {MENU_ITEMS.map(({ label, icon, href }) => {
          const content = (
            <>
              <View style={styles.badge} aria-hidden>
                <AppIcon name={icon} size={20} color={tokens.colors.text} />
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
              <View key={label} style={styles.row}>
                {content}
              </View>
            );
          return (
            <Pressable
              key={label}
              accessibilityRole="link"
              style={styles.row}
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
  unavailable: { ...tokens.typography.caption, color: tokens.colors.textMuted },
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
