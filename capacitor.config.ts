import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.momi.app',
  appName: 'Momi',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
