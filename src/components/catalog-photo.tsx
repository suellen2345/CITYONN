import { useState } from 'react';
import {
  Image,
  View,
  type ImageResizeMode,
  type ImageSourcePropType,
  type ImageStyle,
  type StyleProp,
} from 'react-native';

import { tokens } from '@/theme';

import { AppIcon, type AppIconName } from './app-icon';

type CatalogPhotoProps = {
  source?: ImageSourcePropType | null;
  style: StyleProp<ImageStyle>;
  accessibilityLabel?: string;
  resizeMode?: ImageResizeMode;
  fallbackIcon?: AppIconName;
};

export function CatalogPhoto(props: CatalogPhotoProps) {
  return <Photo key={JSON.stringify(props.source)} {...props} />;
}

function Photo({
  source,
  style,
  accessibilityLabel,
  resizeMode = 'cover',
  fallbackIcon = 'store',
}: CatalogPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (!source || failed) {
    return (
      <View
        accessible={!!accessibilityLabel}
        accessibilityRole={accessibilityLabel ? 'image' : undefined}
        accessibilityLabel={
          accessibilityLabel ? `${accessibilityLabel} (imagem indisponível)` : undefined
        }
        aria-hidden={!accessibilityLabel}
        style={[
          style,
          {
            backgroundColor: tokens.colors.elevated,
            alignItems: 'center',
            justifyContent: 'center',
          },
        ]}
      >
        <AppIcon name={fallbackIcon} color={tokens.colors.textSecondary} />
      </View>
    );
  }

  return (
    <Image
      accessible={!!accessibilityLabel}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      aria-hidden={!accessibilityLabel}
      source={source}
      style={style}
      resizeMode={resizeMode}
      onError={() => setFailed(true)}
    />
  );
}
