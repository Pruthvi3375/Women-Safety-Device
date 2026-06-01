import { apiClient } from './client';
import { User, TokenPair } from '../types';

export interface LoginInput { email: string; password: string; }
export interface RegisterInput { email: string; password: string; fullName: string; phone?: string; }
export interface AuthResponse { user: User; tokens: TokenPair; }

export const authApi = {
  login: async (data: LoginInput): Promise<AuthResponse> => {
    const res = await apiClient.post('/auth/login', data);
    return res.data.data;
  },
  register: async (data: RegisterInput): Promise<AuthResponse> => {
    const res = await apiClient.post('/auth/register', data);
    return res.data.data;
  },
  getProfile: async (): Promise<User> => {
    const res = await apiClient.get('/auth/profile');
    return res.data.data;
  },
  updateFcmToken: async (fcmToken: string): Promise<void> => {
    await apiClient.patch('/auth/fcm-token', { fcmToken });
  },
};
