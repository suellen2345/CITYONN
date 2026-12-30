import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { tokens } from '@/theme';

import type { Merchant } from './merchant-authority';

const destinations = [
  { label: 'Início', icon: 'home', section: 'dashboard' },
  { label: 'Publicações', icon: 'megaphone', section: 'conteudos' },
  { label: 'Criar', icon: 'sparkles', section: 'criar' },
  { label: 'Meu perfil', icon: 'user', section: 'perfil' },
] as const;

export function MerchantNavigation({
  section,
  merchant,
}: {
  section: string;
  merchant?: Merchant;
}) {
  const router = useRouter();
  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.bar}>
      <View style={styles.items}>
        {destinations.map((item) => {
          const selected = section === item.section;
          const disabled =
            (!merchant && (item.section === 'conteudos' || item.section === 'criar')) ||
            (merchant?.status === 'suspended' && item.section === 'criar');
          const color = selected ? tokens.colors.accentText : tokens.colors.textMuted;
          return (
            <Pressable
              key={item.section}
              accessibilityRole={item.section === 'criar' ? 'button' : 'tab'}
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              style={({ pressed }) => [styles.item, (pressed || disabled) && styles.dimmed]}
              onPress={() => {
                if (selected) return;
                if (item.section === 'dashboard') router.replace('/anunciante');
                else if (item.section === 'perfil' && !merchant)
                  router.push({ pathname: '/anunciante/[secao]', params: { secao: 'cadastro' } });
                else {
                  const target = {
                    pathname: '/anunciante/[secao]',
                    params: { secao: item.section },
                  } as const;
                  if (item.section === 'criar') router.push(target);
                  else router.replace(target);
                }
              }}
            >
              <View style={item.section === 'criar' ? styles.createIcon : undefined}>
                <AppIcon name={item.icon} size={21} color={color} />
              </View>
              <Text style={[styles.label, { color }]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: tokens.colors.surface,
    borderTopWidth: 1,
    borderColor: tokens.colors.elevated,
  },
  items: {
    alignSelf: 'center',
    maxWidth: tokens.sizes.contentWidth,
    width: '100%',
    flexDirection: 'row',
  },
  item: {
    minHeight: tokens.sizes.bottomBar,
    minWidth: tokens.sizes.touchTarget,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: tokens.spacing.xs,
    paddingVertical: tokens.spacing.sm,
  },
  createIcon: {
    backgroundColor: tokens.colors.elevated,
    borderRadius: tokens.radii.field,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.xs,
  },
  label: { ...tokens.typography.caption, textAlign: 'center' },
  dimmed: { opacity: tokens.interaction.disabledOpacity },
});
