import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

function getExpoProjectId(): string | undefined {
  const extra = Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined;
  const id =
    extra?.eas?.projectId ??
    (Constants.easConfig as { projectId?: string } | null)?.projectId;
  if (id && /^[0-9a-f-]{36}$/i.test(id)) return id;
  return undefined;
}

function isRunningInExpoGo(): boolean {
  return Constants.appOwnership === 'expo';
}

export const NotificationService = {
  async init(): Promise<string | null> {
    if (Platform.OS === 'web') return null;

    if (isRunningInExpoGo()) {
      console.warn('[Notifications] Remote push tokens require a development build on SDK 54.');
      return null;
    }

    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;

    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('[Notifications] Permission not granted');
      return null;
    }

    try {
      const projectId = getExpoProjectId();
      const { data: token } = await Notifications.getExpoPushTokenAsync(
        projectId ? { projectId } : undefined
      );
      if (!token || token.length < 10) return null;
      return token;
    } catch (err) {
      console.warn(
        '[Notifications] Push token unavailable (OK for local dev):',
        err instanceof Error ? err.message : err
      );
      return null;
    }
  },

  async showLocalNotification(title: string, body: string, data?: Record<string, unknown>): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data, sound: true },
      trigger: null,
    });
  },

  onNotificationReceived(handler: (notification: Notifications.Notification) => void) {
    return Notifications.addNotificationReceivedListener(handler);
  },

  onNotificationResponse(handler: (response: Notifications.NotificationResponse) => void) {
    return Notifications.addNotificationResponseReceivedListener(handler);
  },
};
