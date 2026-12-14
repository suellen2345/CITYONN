import { PlaceholderScreen } from '@/features/placeholders/placeholder-screen';

export default function Splash() {
  return (
    <PlaceholderScreen
      title="Splash"
      standalone
      links={[{ href: '/home', label: 'Entrar no app' }]}
    />
  );
}
