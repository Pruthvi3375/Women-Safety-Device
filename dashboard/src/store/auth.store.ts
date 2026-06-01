'use client';
import { create } from 'zustand';
import axios from 'axios';
import { User } from '../types';
import { auth } from '../lib/auth';
import { authApi } from '../lib/api';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  init: () => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  init: () => {
    const user = auth.getUser();
    const token = auth.getToken();
    if (user && token) set({ user, isAuthenticated: true });
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const result = await authApi.login(email, password);
      const { user, tokens } = result;

      const allowedRoles = ['ADMIN', 'PROTECTION_TEAM'];
      if (!allowedRoles.includes(user.role)) {
        throw new Error('Access denied. Admin or Protection Team role required.');
      }

      auth.setSession(user, tokens);
      set({ user, isAuthenticated: true });
    } catch (err: unknown) {
      let message = 'Login failed';
      if (axios.isAxiosError(err)) {
        if (!err.response) {
          message =
            'Cannot reach the API. Start the backend (npm run dev in the backend folder on port 3000), then refresh this page.';
        } else {
          message =
            err.response.data?.error?.message ??
            err.response.data?.message ??
            `Request failed (${err.response.status})`;
        }
      } else if (err instanceof Error) {
        message = err.message;
      }
      set({ error: message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: () => {
    auth.clearSession();
    set({ user: null, isAuthenticated: false });
  },

  clearError: () => set({ error: null }),
}));
