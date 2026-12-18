import { Redirect } from 'expo-router';

export default function LegacyBeautyRoute() {
  return (
    <Redirect
      href={{ pathname: '/(tabs)/(explorar)/categorias/[slug]', params: { slug: 'beleza' } }}
    />
  );
}
