import { Image, StyleSheet, View } from 'react-native';

import { tokens } from '@/theme';

const HEADER_LOGO = require('../../assets/images/cityonn-header.png');
const SPLASH_LOGO = require('../../assets/images/cityonn-splash.png');

export function BrandLogo({ variant = 'header' }: { variant?: 'header' | 'splash' }) {
  const splash = variant === 'splash';

  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel={splash ? 'CITYONN. Tudo em um só lugar!' : 'CITYONN'}
      style={splash ? styles.splash : styles.header}
    >
      <Image
        accessible={false}
        source={splash ? SPLASH_LOGO : HEADER_LOGO}
        resizeMode={splash ? 'contain' : 'cover'}
        style={styles.image}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    maxWidth: 152,
    height: 43,
    borderRadius: tokens.radii.button,
    overflow: 'hidden',
  },
  splash: {
    width: '100%',
    maxWidth: 260,
    aspectRatio: 1,
    borderRadius: tokens.radii.card,
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
});
