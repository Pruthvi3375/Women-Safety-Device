import { apiClient } from './client';
import { Incident, IncidentStatus, PaginatedResponse } from '../types';

export interface SOSInput { latitude: number; longitude: number; message?: string; address?: string; }
export interface TamperInput { deviceId: string; latitude?: number; longitude?: number; details?: string; }
export interface NearbyInput { latitude: number; longitude: number; message?: string; radiusMeters?: number; }

export const emergencyApi = {
  triggerSOS: async (data: SOSInput): Promise<Incident> => {
    const res = await apiClient.post('/emergency/sos', data);
    return res.data.data;
  },
  reportTamper: async (data: TamperInput): Promise<{ tamper: unknown; incident: Incident }> => {
    const res = await apiClient.post('/emergency/tamper', data);
    return res.data.data;
  },
  nearbyBroadcast: async (data: NearbyInput): Promise<{ incident: Incident; notifiedCount: number }> => {
    const res = await apiClient.post('/emergency/nearby-broadcast', data);
    return res.data.data;
  },
  listIncidents: async (params: { page?: number; limit?: number; status?: IncidentStatus }): Promise<PaginatedResponse<Incident>> => {
    const res = await apiClient.get('/emergency/incidents', { params });
    return res.data.data;
  },
  getIncident: async (id: string): Promise<Incident> => {
    const res = await apiClient.get(`/emergency/incidents/${id}`);
    return res.data.data;
  },
  updateIncident: async (id: string, status: IncidentStatus): Promise<Incident> => {
    const res = await apiClient.patch(`/emergency/incidents/${id}`, { status });
    return res.data.data;
  },
};
