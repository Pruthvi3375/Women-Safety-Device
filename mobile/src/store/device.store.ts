import { create } from 'zustand';
import { Device } from '../types';
import { deviceApi, PairInput } from '../api/device.api';

interface DeviceState {
  devices: Device[];
  isLoading: boolean;
}

interface DeviceActions {
  fetch: () => Promise<void>;
  pair: (data: PairInput) => Promise<void>;
  unpair: (id: string) => Promise<void>;
  heartbeat: (id: string, batteryLevel?: number) => Promise<void>;
}

export const useDeviceStore = create<DeviceState & DeviceActions>((set, get) => ({
  devices: [],
  isLoading: false,

  fetch: async () => {
    set({ isLoading: true });
    try {
      const data = await deviceApi.list();
      set({ devices: data });
    } catch (err) {
      console.error('[Device] fetch error:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  pair: async (data) => {
    const device = await deviceApi.pair(data);
    set((s) => {
      const exists = s.devices.find((d) => d.id === device.id);
      return {
        devices: exists
          ? s.devices.map((d) => (d.id === device.id ? device : d))
          : [...s.devices, device],
      };
    });
  },

  unpair: async (id) => {
    const updated = await deviceApi.unpair(id);
    set((s) => ({
      devices: s.devices.map((d) => (d.id === id ? updated : d)),
    }));
  },

  heartbeat: async (id, batteryLevel) => {
    await deviceApi.heartbeat(id, batteryLevel);
  },
}));
