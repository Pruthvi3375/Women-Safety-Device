import admin from 'firebase-admin';
import { env } from '../../config/env';

export interface PushPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export class NotificationService {
  private initialized = false;
  private mockMode = true;

  constructor() {
    this.initFirebase();
  }

  private initFirebase(): void {
    const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = env;

    if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
      console.warn('[NotificationService] Firebase not configured — running in mock mode');
      this.mockMode = true;
      return;
    }

    try {
      if (!admin.apps.length) {
        admin.initializeApp({
          credential: admin.credential.cert({
            projectId: FIREBASE_PROJECT_ID,
            clientEmail: FIREBASE_CLIENT_EMAIL,
            privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
          }),
        });
      }
      this.initialized = true;
      this.mockMode = false;
    } catch (error) {
      console.warn('[NotificationService] Firebase init failed — mock mode', error);
      this.mockMode = true;
    }
  }

  async sendToToken(token: string, payload: PushPayload): Promise<void> {
    if (this.mockMode || !this.initialized) {
      console.log('[FCM Mock]', { token: token.slice(0, 12) + '...', ...payload });
      return;
    }

    await admin.messaging().send({
      token,
      notification: { title: payload.title, body: payload.body },
      data: payload.data,
      android: { priority: 'high' },
      apns: { payload: { aps: { sound: 'default', contentAvailable: true } } },
    });
  }

  async sendToMany(tokens: string[], payload: PushPayload): Promise<void> {
    const validTokens = tokens.filter(Boolean);
    if (validTokens.length === 0) return;

    if (this.mockMode || !this.initialized) {
      console.log('[FCM Mock multicast]', { count: validTokens.length, ...payload });
      return;
    }

    const response = await admin.messaging().sendEachForMulticast({
      tokens: validTokens,
      notification: { title: payload.title, body: payload.body },
      data: payload.data,
    });

    if (response.failureCount > 0) {
      console.warn(`[FCM] ${response.failureCount} notifications failed`);
    }
  }
}

export const notificationService = new NotificationService();
