import axios from 'axios';
import Cookies from 'js-cookie';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get('access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshToken = Cookies.get('refresh_token');
      if (refreshToken && !error.config._retry) {
        error.config._retry = true;
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
          const tokens = data.data as { accessToken: string; refreshToken: string };
          Cookies.set('access_token', tokens.accessToken, { expires: 7 });
          Cookies.set('refresh_token', tokens.refreshToken, { expires: 30 });
          error.config.headers.Authorization = `Bearer ${tokens.accessToken}`;
          return api(error.config);
        } catch {
          Cookies.remove('access_token');
          Cookies.remove('refresh_token');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const incidentApi = {
  list: (params?: { page?: number; limit?: number; status?: string; type?: string }) =>
    api.get('/emergency/incidents', { params }).then((r) => r.data.data),
  get: (id: string) => api.get(`/emergency/incidents/${id}`).then((r) => r.data.data),
  update: (id: string, status: string) =>
    api.patch(`/emergency/incidents/${id}`, { status }).then((r) => r.data.data),
};

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }).then((r) => r.data.data),
  profile: () => api.get('/auth/profile').then((r) => r.data.data),
};

export const locationApi = {
  getUserHistory: (userId: string, limit = 50) =>
    api.get(`/locations/users/${userId}/history`, { params: { limit } }).then((r) => r.data.data),
};
