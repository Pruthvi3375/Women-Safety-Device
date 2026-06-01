import { apiClient } from './client';
import { Device } from '../types';

export interface PairInput { deviceId: string; name: string; model?: string; firmwareVer?: string; }

export const deviceApi = {
  list: async (): Promise<Device[]> => {
    const res = await apiClient.get('/devices');
    return res.data.data;
  },
  pair: async (data: PairInput): Promise<Device> => {
    const res = await apiClient.post('/devices/pair', data);
    return res.data.data;
  },
  update: async (id: string, data: Partial<{ name: string; batteryLevel: number; firmwareVer: string }>): Promise<Device> => {
    const res = await apiClient.patch(`/devices/${id}`, data);
    return res.data.data;
  },
  unpair: async (id: string): Promise<Device> => {
    const res = await apiClient.post(`/devices/${id}/unpair`);
    return res.data.data;
  },
  heartbeat: async (id: string, batteryLevel?: number): Promise<Device> => {
    const res = await apiClient.post(`/devices/${id}/heartbeat`, { batteryLevel });
    return res.data.data;
  },
};
