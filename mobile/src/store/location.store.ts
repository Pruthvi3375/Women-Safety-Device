import { create } from 'zustand';
import { LocationTrack } from '../types';
import { locationApi } from '../api/location.api';
import * as Location from 'expo-location';

interface LocationState {
  currentLocation: Location.LocationObject | null;
  history: LocationTrack[];
  isTracking: boolean;
  isLoading: boolean;
}

interface LocationActions {
  setCurrentLocation: (loc: Location.LocationObject) => void;
  fetchHistory: () => Promise<void>;
  setTracking: (v: boolean) => void;
}

export const useLocationStore = create<LocationState & LocationActions>((set) => ({
  currentLocation: null,
  history: [],
  isTracking: false,
  isLoading: false,

  setCurrentLocation: (loc) => set({ currentLocation: loc }),

  fetchHistory: async () => {
    set({ isLoading: true });
    try {
      const tracks = await locationApi.getHistory(undefined, 100);
      set({ history: tracks });
    } catch (err) {
      console.error('[Location] fetchHistory error:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  setTracking: (v) => set({ isTracking: v }),
}));
