import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CatalogAction } from '@/components/catalog-action';
import { BrandLogo } from '@/components/brand-logo';
import { tokens } from '@/theme';

export function SplashScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.identity}>
          <BrandLogo large editorial />
          <Text style={styles.tagline}>Tudo em um só lugar!</Text>
        </View>
        <View style={styles.actions}>
          <Text style={styles.motto}>Compre • Compare • Economize</Text>
          <Link href="/home" replace asChild>
            <CatalogAction label="Entrar no app" accessibilityRole="link" />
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
    padding: tokens.spacing.screenPadding,
    width: '100%',
    maxWidth: tokens.sizes.contentWidth,
  },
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
    color: tokens.colors.textSecondary,
    textAlign: 'center',
    padding: tokens.spacing.md,
  },
});
