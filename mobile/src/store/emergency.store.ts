import { create } from 'zustand';
import { Incident, SocketAlert } from '../types';
import { emergencyApi, SOSInput } from '../api/emergency.api';

interface EmergencyState {
  incidents: Incident[];
  liveAlerts: SocketAlert[];
  activeIncident: Incident | null;
  isLoading: boolean;
  isSosActive: boolean;
  total: number;
  page: number;
}

interface EmergencyActions {
  triggerSOS: (data: SOSInput) => Promise<Incident>;
  fetchIncidents: (page?: number) => Promise<void>;
  addAlert: (alert: SocketAlert) => void;
  clearAlerts: () => void;
  setActiveIncident: (incident: Incident | null) => void;
  setSosActive: (active: boolean) => void;
}

export const useEmergencyStore = create<EmergencyState & EmergencyActions>((set, get) => ({
  incidents: [],
  liveAlerts: [],
  activeIncident: null,
  isLoading: false,
  isSosActive: false,
  total: 0,
  page: 1,

  triggerSOS: async (data) => {
    set({ isSosActive: true });
    try {
      const incident = await emergencyApi.triggerSOS(data);
      set((s) => ({
        incidents: [incident, ...s.incidents],
        activeIncident: incident,
      }));
      return incident;
    } finally {
      set({ isSosActive: false });
    }
  },

  fetchIncidents: async (page = 1) => {
    set({ isLoading: true });
    try {
      const result = await emergencyApi.listIncidents({ page, limit: 20 });
      set((s) => ({
        incidents: page === 1 ? result.items : [...s.incidents, ...result.items],
        total: result.total,
        page,
      }));
    } catch (err) {
      console.error('[Emergency] fetchIncidents error:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  addAlert: (alert) => {
    set((s) => ({ liveAlerts: [alert, ...s.liveAlerts].slice(0, 50) }));
  },

  clearAlerts: () => set({ liveAlerts: [] }),
  setActiveIncident: (incident) => set({ activeIncident: incident }),
  setSosActive: (active) => set({ isSosActive: active }),
}));
