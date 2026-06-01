import Constants from 'expo-constants';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { apiClient } from '../api/client';

export const BACKGROUND_LOCATION_TASK = 'WOMEN_SAFETY_BG_LOCATION';

// Register the background task handler at module load time
TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error('[BG Location]', error.message);
    return;
  }
  if (data) {
    const { locations } = data as { locations: Location.LocationObject[] };
    const loc = locations[locations.length - 1];
    if (loc) {
      try {
        const { latitude, longitude, accuracy, speed, heading, altitude } = loc.coords;
        await apiClient.post('/locations', {
          latitude,
          longitude,
          ...(accuracy != null && { accuracy }),
          ...(speed != null && { speed }),
          ...(heading != null && { heading }),
          ...(altitude != null && { altitude }),
        });
      } catch {
        // Silent fail in background
      }
    }
  }
});

export const LocationService = {
  async registerBackgroundTask(): Promise<void> {
    if (Platform.OS === 'web') return;
    if (Constants.appOwnership === 'expo') return;

    try {
      const { status: fg } = await Location.requestForegroundPermissionsAsync();
      if (fg !== 'granted') return;

      const { status: bg } = await Location.requestBackgroundPermissionsAsync();
      if (bg !== 'granted') return;

      const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_LOCATION_TASK);
      if (!isRegistered) {
        await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 15000,
          distanceInterval: 20,
          showsBackgroundLocationIndicator: true,
          foregroundService: {
            notificationTitle: 'Safety Tracking Active',
            notificationBody: 'Women Safety is monitoring your location.',
            notificationColor: '#F43F5E',
          },
        });
      }
    } catch (err) {
      console.warn('[LocationService] Background task registration failed:', err);
    }
  },

  async stopBackgroundTask(): Promise<void> {
    try {
      const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_LOCATION_TASK);
      if (isRegistered) {
        await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
      }
    } catch (err) {
      console.warn('[LocationService] Stop failed:', err);
    }
  },

  async getCurrentLocation(): Promise<Location.LocationObject | null> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return null;
      return await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
    } catch {
      return null;
    }
  },
};
