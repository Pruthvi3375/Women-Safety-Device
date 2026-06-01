import { apiClient } from './client';
import { LocationTrack } from '../types';

export interface LocationInput {
  latitude: number; longitude: number;
  accuracy?: number; speed?: number; heading?: number; altitude?: number;
}

export const locationApi = {
  record: async (data: LocationInput): Promise<LocationTrack> => {
    const res = await apiClient.post('/locations', data);
    return res.data.data;
  },
  getLastKnown: async (userId?: string): Promise<{ id: string; lastLatitude: number | null; lastLongitude: number | null; lastLocationAt: string | null }> => {
    const url = userId ? `/locations/users/${userId}` : '/locations/me';
    const res = await apiClient.get(url);
    return res.data.data;
  },
  getHistory: async (userId?: string, limit = 50): Promise<LocationTrack[]> => {
    const url = userId ? `/locations/users/${userId}/history` : '/locations/me/history';
    const res = await apiClient.get(url, { params: { limit } });
    return res.data.data;
  },
};
