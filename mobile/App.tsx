import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { RootNavigator } from './src/navigation/RootNavigator';
import { ThemeProvider, useThemeContext } from './src/theme/ThemeContext';
import { useAuthStore } from './src/store/auth.store';
import { NotificationService } from './src/services/NotificationService';
import { LocationService } from './src/services/LocationService';

function AppCore() {
  const { isDark } = useThemeContext();
  const initAuth = useAuthStore((s) => s.init);

  useEffect(() => {
    initAuth();
    NotificationService.init();
    LocationService.registerBackgroundTask();
  }, []);

  const navTheme = isDark
    ? { ...DarkTheme, colors: { ...DarkTheme.colors, background: '#0F172A', card: '#1E293B', border: '#334155' } }
    : { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: '#F8FAFC', card: '#FFFFFF', border: '#E2E8F0' } };

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppCore />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
