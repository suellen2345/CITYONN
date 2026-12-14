import { useRouter } from 'expo-router';

import { PlaceholderScreen } from '@/features/placeholders/placeholder-screen';

export default function Beauty() {
  const router = useRouter();

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  }

  return <PlaceholderScreen title="Beleza" standalone onBack={goBack} />;
}
