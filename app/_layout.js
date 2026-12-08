// Root Expo Router Layout for Habit Garden (Android + Web)
// Includes the 2-second Premium Blooming Fantasy Flower-Pot Splash Screen on app open!
import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SplashLoadingScreen from '../components/SplashLoadingScreen';
import { GardenProvider, useGarden } from '../features/GardenContext';

function ThemedRootStack() {
  const { user, theme } = useGarden();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.title = 'Habit Garden — Cozy 3D Habit Sanctuary';
    document.body.style.backgroundColor = theme.bg;
    let styleTag = document.getElementById('habit-garden-a11y-styles');
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'habit-garden-a11y-styles';
      document.head.appendChild(styleTag);
    }
    styleTag.textContent = `
      *:focus-visible {
        outline: 2.5px solid ${theme.primary} !important;
        outline-offset: 2px !important;
      }
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
    `;
  }, [theme]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar style={user.theme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: user.reducedMotion ? 'none' : 'fade',
          contentStyle: { backgroundColor: theme.bg },
        }}
      />
      {showSplash && (
        <SplashLoadingScreen onFinish={() => setShowSplash(false)} />
      )}
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GardenProvider>
        <ThemedRootStack />
      </GardenProvider>
    </SafeAreaProvider>
  );
}
