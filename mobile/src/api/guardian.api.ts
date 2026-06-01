import { apiClient } from './client';
import { Guardian } from '../types';

export interface GuardianInput {
  name: string; phone: string; email?: string;
  relationship?: string; isPrimary?: boolean; notifyOnSos?: boolean;
}

export const guardianApi = {
  list: async (): Promise<Guardian[]> => {
    const res = await apiClient.get('/guardians');
    return res.data.data;
  },
  create: async (data: GuardianInput): Promise<Guardian> => {
    const res = await apiClient.post('/guardians', data);
    return res.data.data;
  },
  update: async (id: string, data: Partial<GuardianInput>): Promise<Guardian> => {
    const res = await apiClient.patch(`/guardians/${id}`, data);
    return res.data.data;
  },
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/guardians/${id}`);
  },
};
