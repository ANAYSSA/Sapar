import type { ExpoConfig } from 'expo/config';
import brand from './src/brand/config.json';

const config: ExpoConfig = {
  name: brand.name,
  slug: 'se-sila-cultural-route',
  scheme: ['sapar', 'mura'],
  version: '1.1.0',
  description: brand.description,
  icon: brand.assets.icon,
  userInterfaceStyle: 'light',
  ios: { bundleIdentifier: 'kz.sesila.mura', supportsTablet: true },
  android: {
    package: 'kz.sesila.mura',
    versionCode: 2,
    adaptiveIcon: {
      foregroundImage: brand.assets.foreground,
      backgroundImage: brand.assets.adaptiveBackground,
      backgroundColor: brand.accent
    }
  },
  web: { bundler: 'metro', output: 'static', favicon: brand.assets.favicon },
  plugins: ['expo-router', ['expo-splash-screen', {
    backgroundColor: brand.accent, image: brand.assets.splash, imageWidth: 160
  }]]
};
export default config;
