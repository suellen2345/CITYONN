import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CatalogAction } from '@/components/catalog-action';
import { useCatalogCity } from '@/features/location/catalog-city';
import { BrandLogo } from '@/components/brand-logo';
import { tokens } from '@/theme';

export function SplashScreen() {
  const router = useRouter();
  const { city, selectCity } = useCatalogCity();
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const ready = await selectCity(city);
        if (!active) return;
        if (ready) router.replace('/home');
        else setFailed(true);
      } catch {
        if (active) setFailed(true);
      }
    }
    void initialize();
    return () => {
      active = false;
    };
  }, [attempt, city, router, selectCity]);

  return (
    <SafeAreaView style={styles.screen}>
      <View aria-hidden pointerEvents="none" style={[styles.ribbon, styles.topRibbon]} />
      <View aria-hidden pointerEvents="none" style={[styles.ribbon, styles.bottomRibbon]} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.identity}>
          <BrandLogo variant="splash" />
        </View>
        <View style={styles.actions}>
          <Text style={styles.motto}>Compre • Compare • Economize</Text>
          {failed ? (
            <>
              <Text accessibilityLiveRegion="polite" style={styles.motto}>
                Não foi possível abrir a cidade inicial.
              </Text>
              <CatalogAction
                label="Tentar novamente"
                onPress={() => {
                  setFailed(false);
                  setAttempt((value) => value + 1);
                }}
              />
            </>
          ) : (
            <ActivityIndicator
              accessibilityLabel="Abrindo o CITYONN"
              color={tokens.colors.accentText}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.background, overflow: 'hidden' },
  content: {
    alignSelf: 'center',
    flexGrow: 1,
    justifyContent: 'space-between',
    padding: tokens.spacing.xl,
    width: '100%',
    maxWidth: tokens.sizes.contentWidth,
  },
  ribbon: {
    position: 'absolute',
    width: '125%',
    height: '34%',
    backgroundImage: tokens.gradients.brandFade,
    borderRadius: tokens.radii.pill,
  },
  topRibbon: { top: '-18%', left: '-27%', transform: [{ rotate: '-24deg' }] },
  bottomRibbon: { bottom: '-22%', right: '-25%', transform: [{ rotate: '156deg' }] },
  identity: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: tokens.spacing.md,
    paddingVertical: tokens.spacing.xl,
  },
  actions: { gap: tokens.spacing.lg, alignItems: 'stretch', paddingBottom: tokens.spacing.lg },
  motto: {
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.pill,
    textAlign: 'center',
    padding: tokens.spacing.md,
  },
});
