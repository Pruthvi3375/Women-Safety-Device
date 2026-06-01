import { create } from 'zustand';
import { Guardian } from '../types';
import { guardianApi, GuardianInput } from '../api/guardian.api';

interface GuardianState {
  guardians: Guardian[];
  isLoading: boolean;
}

interface GuardianActions {
  fetch: () => Promise<void>;
  add: (data: GuardianInput) => Promise<void>;
  update: (id: string, data: Partial<GuardianInput>) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useGuardianStore = create<GuardianState & GuardianActions>((set) => ({
  guardians: [],
  isLoading: false,

  fetch: async () => {
    set({ isLoading: true });
    try {
      const data = await guardianApi.list();
      set({ guardians: data });
    } catch (err) {
      console.error('[Guardians] fetch error:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  add: async (data) => {
    const guardian = await guardianApi.create(data);
    set((s) => ({ guardians: [...s.guardians, guardian] }));
  },

  update: async (id, data) => {
    const updated = await guardianApi.update(id, data);
    set((s) => ({
      guardians: s.guardians.map((g) => (g.id === id ? updated : g)),
    }));
  },

  remove: async (id) => {
    await guardianApi.remove(id);
    set((s) => ({ guardians: s.guardians.filter((g) => g.id !== id) }));
  },
}));
