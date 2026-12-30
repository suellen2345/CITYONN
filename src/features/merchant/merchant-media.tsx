import { useEffect, useState } from 'react';
import { Image, Platform, type ImageProps } from 'react-native';

import { catalogEnv } from '@/config/env';

import { privateImage } from './merchant-commercial';
import { useMerchantSession } from './merchant-session';

export function MerchantMedia({
  media,
  fallback,
  ...image
}: Omit<ImageProps, 'source'> & {
  media: string;
  fallback: React.ReactNode;
}) {
  const token = useMerchantSession()?.access_token;
  const [webImage, setWebImage] = useState<string>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || !token) return;
    const controller = new AbortController();
    let url: string | undefined;
    void privateImage(token, media, controller.signal)
      .then((blob) => {
        if (!controller.signal.aborted) {
          url = URL.createObjectURL(blob);
          setWebImage(url);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [media, token]);

  const uri =
    Platform.OS === 'web'
      ? webImage
      : catalogEnv.url && catalogEnv.url + '/functions/v1/commercial-images-v1/private/' + media;
  if (failed || !uri || !token || !catalogEnv.key) return fallback;
  return (
    <Image
      {...image}
      source={
        Platform.OS === 'web'
          ? { uri }
          : {
              uri,
              headers: { Authorization: 'Bearer ' + token, apikey: catalogEnv.key },
            }
      }
      onError={() => setFailed(true)}
    />
  );
}
