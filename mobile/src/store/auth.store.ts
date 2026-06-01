import { create } from 'zustand';
import { User, TokenPair } from '../types';
import { SecureStorage } from '../services/SecureStorage';
import { authApi, LoginInput, RegisterInput } from '../api/auth.api';

interface AuthState {
  user: User | null;
  tokens: TokenPair | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isInitialized: boolean;
  error: string | null;
}

interface AuthActions {
  init: () => Promise<void>;
  login: (data: LoginInput) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  setTokens: (tokens: TokenPair) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  user: null,
  tokens: null,
  isLoading: false,
  isAuthenticated: false,
  isInitialized: false,
  error: null,

  init: async () => {
    try {
      const [tokens, user] = await Promise.all([
        SecureStorage.getTokens(),
        SecureStorage.getUser(),
      ]);
      if (tokens && user) {
        set({ tokens, user, isAuthenticated: true });
      }
    } catch {
      // Non-blocking
    } finally {
      set({ isInitialized: true });
    }
  },

  login: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const result = await authApi.login(data);
      await SecureStorage.setTokens(result.tokens);
      await SecureStorage.setUser(result.user);
      set({ user: result.user, tokens: result.tokens, isAuthenticated: true });
    } catch (err: unknown) {
      let message = 'Login failed';
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } }; message?: string; code?: string };
      if (!axiosErr.response) {
        message =
          'Cannot reach the API. Start the backend, then set EXPO_PUBLIC_API_URL in mobile/.env to your PC LAN IP (Expo Go on phone).';
      } else {
        message = axiosErr.response?.data?.error?.message ?? message;
      }
      set({ error: message });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const result = await authApi.register(data);
      await SecureStorage.setTokens(result.tokens);
      await SecureStorage.setUser(result.user);
      set({ user: result.user, tokens: result.tokens, isAuthenticated: true });
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
      set({ error: apiMsg ?? 'Registration failed' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    await SecureStorage.clear();
    set({ user: null, tokens: null, isAuthenticated: false });
  },

  setTokens: (tokens) => set({ tokens }),
  clearError: () => set({ error: null }),
}));
