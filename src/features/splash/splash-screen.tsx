import { Link } from 'expo-router';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo, BrandMark } from '@/components/brand-logo';
import { tokens } from '@/theme';

export function SplashScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View aria-hidden pointerEvents="none" style={[styles.ribbon, styles.topRibbon]} />
      <View aria-hidden pointerEvents="none" style={[styles.ribbon, styles.bottomRibbon]} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.identity}>
          <BrandMark large />
          <BrandLogo large />
          <Text style={styles.tagline}>Tudo em um só lugar!</Text>
        </View>
        <View style={styles.actions}>
          <Text style={styles.motto}>Compre • Compare • Economize</Text>
          <Link
            href="/home"
            replace
            asChild
            onPress={(event) => {
              if (Platform.OS !== 'web') return;
              event.preventDefault();
              window.location.replace('/home');
            }}
          >
            <Pressable accessibilityRole="link" style={styles.enter}>
              <Text style={styles.enterLabel}>Entrar no app</Text>
            </Pressable>
          </Link>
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
  tagline: { ...tokens.typography.heading, color: tokens.colors.text, textAlign: 'center' },
  actions: { gap: tokens.spacing.lg, alignItems: 'stretch', paddingBottom: tokens.spacing.lg },
  motto: {
    ...tokens.typography.body,
    color: tokens.colors.text,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.pill,
    textAlign: 'center',
    padding: tokens.spacing.md,
  },
  enter: {
    backgroundColor: tokens.colors.brand,
    backgroundImage: tokens.gradients.brand,
    borderRadius: tokens.radii.pill,
    justifyContent: 'center',
    minHeight: tokens.sizes.touchTarget,
    padding: tokens.spacing.md,
  },
  enterLabel: { ...tokens.typography.emphasis, color: tokens.colors.text, textAlign: 'center' },
});
