import Constants from 'expo-constants';
import { Platform } from 'react-native';

type Extra = { apiUrl?: string; socketUrl?: string };

function fromExtra(): Extra {
  return (Constants.expoConfig?.extra ?? {}) as Extra;
}

/**
 * API base URL for local development.
 * - Set EXPO_PUBLIC_API_URL in mobile/.env (required for physical device + Expo Go).
 * - Android emulator default: http://10.0.2.2:3000/api/v1
 * - iOS simulator / web: http://localhost:3000/api/v1
 */
export function getApiBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  }
  const extra = fromExtra();
  if (extra.apiUrl) return extra.apiUrl.replace(/\/$/, '');

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000/api/v1';
  }
  return 'http://localhost:3000/api/v1';
}

export function getSocketUrl(): string {
  if (process.env.EXPO_PUBLIC_SOCKET_URL) {
    return process.env.EXPO_PUBLIC_SOCKET_URL.replace(/\/$/, '');
  }
  const extra = fromExtra();
  if (extra.socketUrl) return extra.socketUrl.replace(/\/$/, '');

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }
  return 'http://localhost:3000';
}
