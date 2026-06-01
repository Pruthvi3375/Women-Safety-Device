'use client';
import { create } from 'zustand';

export interface MapUser {
  userId: string;
  fullName?: string;
  latitude: number;
  longitude: number;
  updatedAt: string;
  hasSOS: boolean;
  hasTamper: boolean;
}

interface MapState {
  users: Record<string, MapUser>;
  selectedUserId: string | null;
  filter: 'all' | 'sos' | 'tamper';
}

interface MapActions {
  upsertUser: (user: MapUser) => void;
  setSelected: (id: string | null) => void;
  setFilter: (f: MapState['filter']) => void;
}

export const useMapStore = create<MapState & MapActions>((set) => ({
  users: {},
  selectedUserId: null,
  filter: 'all',

  upsertUser: (user) =>
    set((s) => ({ users: { ...s.users, [user.userId]: user } })),

  setSelected: (id) => set({ selectedUserId: id }),
  setFilter: (filter) => set({ filter }),
}));
