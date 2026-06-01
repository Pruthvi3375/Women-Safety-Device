import Cookies from 'js-cookie';
import { User, TokenPair } from '../types';

const COOKIE_OPTS = { expires: 7, path: '/', sameSite: 'strict' as const };

export const auth = {
  setSession(user: User, tokens: TokenPair) {
    Cookies.set('access_token', tokens.accessToken, COOKIE_OPTS);
    Cookies.set('refresh_token', tokens.refreshToken, { ...COOKIE_OPTS, expires: 30 });
    localStorage.setItem('dashboard_user', JSON.stringify(user));
  },

  clearSession() {
    Cookies.remove('access_token');
    Cookies.remove('refresh_token');
    localStorage.removeItem('dashboard_user');
  },

  getUser(): User | null {
    try {
      const raw = localStorage.getItem('dashboard_user');
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  },

  getToken(): string | null {
    return Cookies.get('access_token') ?? null;
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
