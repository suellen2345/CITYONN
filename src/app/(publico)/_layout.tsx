import { Stack } from 'expo-router/stack';

import { CatalogCityProvider } from '@/features/location/catalog-city';

export default function PublicLayout() {
  return (
    <CatalogCityProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </CatalogCityProvider>
  );
}
