import { Stack } from 'expo-router/stack';

export const unstable_settings = { initialRouteName: 'home' };

export default function HomeLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
