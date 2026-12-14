import { Link, type Href } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/screen-header';
import { tokens } from '@/theme';

type PlaceholderScreenProps = {
  title: string;
  links?: readonly { label: string; href: Href }[];
  onBack?: () => void;
  standalone?: boolean;
};

export function PlaceholderScreen({ title, links, onBack, standalone }: PlaceholderScreenProps) {
  return (
    <SafeAreaView
      edges={standalone ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']}
      style={styles.screen}
    >
      <ScreenHeader title={title} onBack={onBack} />
      {links && (
        <ScrollView contentContainerStyle={styles.links}>
          {links.map(({ label, href }) => (
            <Link key={label} href={href} style={styles.link}>
              <Text>{label}</Text>
            </Link>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.background },
  links: { padding: tokens.spacing.lg, gap: tokens.spacing.sm, alignItems: 'flex-start' },
  link: {
    ...tokens.typography.emphasis,
    color: tokens.colors.text,
    backgroundColor: tokens.colors.brand,
    backgroundImage: tokens.gradients.brand,
    borderRadius: tokens.radii.card,
    minHeight: tokens.sizes.touchTarget,
    minWidth: tokens.sizes.touchTarget,
    padding: tokens.spacing.md,
  },
});
