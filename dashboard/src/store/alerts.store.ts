'use client';
import { create } from 'zustand';
import { SocketAlert, IncidentType } from '../types';

interface AlertEntry extends SocketAlert {
  id: string;
  receivedAt: string;
  read: boolean;
}

interface AlertsState {
  alerts: AlertEntry[];
  unreadCount: number;
  isConnected: boolean;
}

interface AlertsActions {
  addAlert: (alert: SocketAlert) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clearAlerts: () => void;
  setConnected: (v: boolean) => void;
}

export const useAlertsStore = create<AlertsState & AlertsActions>((set, get) => ({
  alerts: [],
  unreadCount: 0,
  isConnected: false,

  addAlert: (alert) => {
    const entry: AlertEntry = {
      ...alert,
      id: `${Date.now()}-${Math.random()}`,
      receivedAt: new Date().toISOString(),
      read: false,
    };
    set((s) => ({
      alerts: [entry, ...s.alerts].slice(0, 200),
      unreadCount: s.unreadCount + 1,
    }));
  },

  markRead: (id) =>
    set((s) => ({
      alerts: s.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)),
      unreadCount: Math.max(0, s.unreadCount - 1),
    })),

  markAllRead: () =>
    set((s) => ({ alerts: s.alerts.map((a) => ({ ...a, read: true })), unreadCount: 0 })),

  clearAlerts: () => set({ alerts: [], unreadCount: 0 }),

  setConnected: (v) => set({ isConnected: v }),
}));
