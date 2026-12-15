import { useRouter } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { tokens } from '@/theme';

import { ScreenHeader } from './screen-header';

type CatalogScreenProps = { title: string; children: ReactNode; showBack?: boolean };

export function CatalogScreen({ title, children, showBack = false }: CatalogScreenProps) {
  const router = useRouter();
  const focused = useIsFocused();

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.navigate('/home');
    }
  }

  return (
    <SafeAreaView
      aria-hidden={!focused}
      importantForAccessibility={focused ? 'auto' : 'no-hide-descendants'}
      edges={['top', 'left', 'right']}
      style={styles.screen}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title={title} onBack={showBack ? goBack : undefined} style={styles.header} />
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function CatalogEmpty() {
  return (
    <Text style={styles.empty} accessibilityLiveRegion="polite">
      Nenhuma oferta no momento.
    </Text>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.background },
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: tokens.sizes.contentWidth,
    paddingHorizontal: tokens.spacing.lg,
    paddingBottom: tokens.spacing.xl,
    gap: tokens.spacing.md,
  },
  header: { paddingHorizontal: 0, paddingBottom: 0 },
  empty: { ...tokens.typography.body, color: tokens.colors.textMuted },
});
