import { apiClient } from './client';
import { MonitoredRoute, RouteWaypoint } from '../types';

export const routeApi = {
  list: async (): Promise<MonitoredRoute[]> => {
    const res = await apiClient.get('/routes');
    return res.data.data;
  },
  create: async (name: string, waypoints: RouteWaypoint[]): Promise<MonitoredRoute> => {
    const res = await apiClient.post('/routes', { name, waypoints });
    return res.data.data;
  },
  get: async (id: string): Promise<MonitoredRoute> => {
    const res = await apiClient.get(`/routes/${id}`);
    return res.data.data;
  },
  checkDeviation: async (routeId: string, latitude: number, longitude: number) => {
    const res = await apiClient.post('/routes/check-deviation', { routeId, latitude, longitude });
    return res.data.data;
  },
  deactivate: async (id: string): Promise<MonitoredRoute> => {
    const res = await apiClient.post(`/routes/${id}/deactivate`);
    return res.data.data;
  },
};
