import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.51bd3c9782354d8882591d9935b5897c',
  appName: 'KAIROS',
  webDir: 'dist',
  server: {
    url: 'https://51bd3c97-8235-4d88-8259-1d9935b5897c.lovableproject.com?forceHideBadge=true',
    cleartext: true,
  },
  backgroundColor: '#0a0a0a',
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#0a0a0a',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0a0a0a',
    },
  },
};

export default config;