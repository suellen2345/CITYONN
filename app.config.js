const withMaps = require('react-native-maps/app.plugin').default;

module.exports = ({ config }) => {
  const androidGoogleMapsApiKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY?.trim();
  const iosGoogleMapsApiKey = process.env.GOOGLE_MAPS_IOS_API_KEY?.trim();
  const configured = {
    android: Boolean(androidGoogleMapsApiKey),
    ios: Boolean(iosGoogleMapsApiKey),
  };
  const app = { ...config, extra: { ...config.extra, googleMaps: configured } };

  if (configured.android || configured.ios) {
    return withMaps(app, { androidGoogleMapsApiKey, iosGoogleMapsApiKey });
  }
  return app;
};
