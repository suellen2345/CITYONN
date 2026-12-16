import { Stack } from 'expo-router/stack';

export const unstable_settings = { anchor: 'explorar' };

export default function PublicStack() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
