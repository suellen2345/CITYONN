import { PlaceholderScreen } from '@/features/placeholders/placeholder-screen';

export default function Home() {
  return (
    <PlaceholderScreen
      title="Home"
      links={[
        { href: '/em-alta', label: 'Em Alta' },
        { href: '/beleza', label: 'Beleza' },
      ]}
    />
  );
}
