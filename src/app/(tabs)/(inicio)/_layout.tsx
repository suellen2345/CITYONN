import { Stack } from 'expo-router/stack';

export const unstable_settings = { anchor: 'home' };

export default function PublicStack() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
