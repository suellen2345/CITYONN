import { DarkTheme, ThemeProvider } from 'expo-router/react-navigation';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';

import { MerchantSessionProvider } from '@/features/merchant/merchant-session';
import { tokens } from '@/theme';

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: tokens.colors.primary,
    background: tokens.colors.background,
    card: tokens.colors.surface,
    text: tokens.colors.textPrimary,
    border: tokens.colors.surface,
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={theme}>
      <StatusBar style="light" />
      <MerchantSessionProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </MerchantSessionProvider>
    </ThemeProvider>
  );
}
