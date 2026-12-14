import { Image, type ImageSourcePropType, type ImageStyle, type StyleProp } from 'react-native';

export function CatalogPhoto({
  source,
  style,
}: {
  source: ImageSourcePropType;
  style: StyleProp<ImageStyle>;
}) {
  return <Image aria-hidden accessible={false} source={source} style={style} resizeMode="cover" />;
}
