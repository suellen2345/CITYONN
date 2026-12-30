import { useRouter, useScrollToTop, useSegments } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import { useRef, type ComponentRef, type ReactElement, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { tokens } from '@/theme';

import { AppIcon } from './app-icon';
import { ScreenHeader } from './screen-header';

type CatalogScreenProps = {
  title: string | ReactElement;
  subtitle?: string;
  accessory?: ReactNode;
  children: ReactNode;
  showBack?: boolean;
  bottomSafeArea?: boolean;
  editorial?: boolean;
  fill?: boolean;
  adjustKeyboardInsets?: boolean;
};

export function CatalogScreen({
  title,
  subtitle,
  accessory,
  children,
  showBack = false,
  bottomSafeArea = showBack,
  editorial = false,
  fill = false,
  adjustKeyboardInsets = false,
}: CatalogScreenProps) {
  const router = useRouter();
  const segments: readonly string[] = useSegments();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scroll);
  const focused = useIsFocused();

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(segments.includes('(explorar)') ? '/explorar' : '/home');
    }
  }

  return (
    <SafeAreaView
      aria-hidden={!focused}
      importantForAccessibility={focused ? 'auto' : 'no-hide-descendants'}
      edges={bottomSafeArea ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']}
      style={styles.screen}
    >
      <ScrollView
        ref={scroll}
        contentContainerStyle={[
          styles.content,
          editorial && styles.editorialContent,
          fill && styles.fill,
        ]}
        automaticallyAdjustKeyboardInsets={adjustKeyboardInsets}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={!editorial}
      >
        <ScreenHeader
          title={title}
          subtitle={subtitle}
          accessory={accessory}
          onBack={showBack ? goBack : undefined}
          style={styles.header}
          centered={editorial && !subtitle}
        />
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function CatalogEmpty({ message = 'Nenhuma oferta no momento.' }: { message?: string }) {
  return (
    <View style={styles.emptyState} accessibilityLiveRegion="polite">
      <AppIcon name="info" color={tokens.colors.textSecondary} />
      <Text style={styles.empty}>{message}</Text>
    </View>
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
  editorialContent: { paddingHorizontal: tokens.spacing.screenPadding, gap: tokens.spacing.lg },
  fill: { flexGrow: 1, gap: tokens.spacing.sm, paddingBottom: tokens.spacing.sm },
  header: { paddingHorizontal: 0, paddingBottom: 0 },
  emptyState: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: tokens.spacing.sm,
    padding: tokens.spacing.md,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.field,
  },
  empty: { flex: 1, ...tokens.typography.body, color: tokens.colors.textSecondary },
});
