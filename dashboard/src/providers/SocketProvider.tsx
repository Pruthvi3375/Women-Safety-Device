'use client';
import React, { createContext, useContext, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/auth.store';
import { useAlertsStore } from '../store/alerts.store';
import { useMapStore } from '../store/map.store';
import { SocketAlert } from '../types';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:3000';

const SocketContext = createContext<{ socket: Socket | null }>({ socket: null });

const SEVERITY_COLORS: Record<string, string> = {
  SOS: '#EF4444',
  TAMPER: '#F59E0B',
  ROUTE_DEVIATION: '#3B82F6',
  NEARBY_BROADCAST: '#8B5CF6',
};

function showAlertToast(type: string, alert: SocketAlert) {
  const color = SEVERITY_COLORS[type] ?? '#F43F5E';
  const labels: Record<string, string> = {
    SOS: '🚨 SOS Emergency',
    TAMPER: '⚠️ Device Tamper',
    ROUTE_DEVIATION: '📍 Route Deviation',
    NEARBY_BROADCAST: '📡 Nearby Emergency',
  };
  toast(
    () => (
      <div>
        <p className="font-bold" style={{ color }}>{labels[type] ?? type}</p>
        <p className="text-sm text-slate-300">{alert.fullName ?? 'Unknown user'}</p>
        {alert.message && <p className="text-xs text-slate-400 mt-1">{alert.message}</p>}
      </div>
    ),
    { icon: '🔔', duration: type === 'SOS' ? 10000 : 6000 }
  );
}

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.user ? s.isAuthenticated : false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const addAlert = useAlertsStore((s) => s.addAlert);
  const setConnected = useAlertsStore((s) => s.setConnected);
  const upsertUser = useMapStore((s) => s.upsertUser);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      socketRef.current?.disconnect();
      setConnected(false);
      return;
    }

    const { access_token } = document.cookie
      .split('; ')
      .reduce((acc, pair) => {
        const [k, v] = pair.split('=');
        return { ...acc, [k]: v };
      }, {} as Record<string, string>);

    if (!access_token) return;

    const socket = io(SOCKET_URL, {
      path: '/socket.io',
      auth: { token: access_token },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
      transports: ['websocket'],
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('sos:triggered', (data: SocketAlert) => {
      addAlert({ ...data, type: 'SOS' });
      showAlertToast('SOS', data);
      if (data.latitude && data.longitude) {
        upsertUser({
          userId: data.userId,
          fullName: data.fullName,
          latitude: data.latitude,
          longitude: data.longitude,
          updatedAt: new Date().toISOString(),
          hasSOS: true,
          hasTamper: false,
        });
      }
    });

    socket.on('tamper:alert', (data: SocketAlert) => {
      addAlert({ ...data, type: 'TAMPER' });
      showAlertToast('TAMPER', data);
      if (data.latitude && data.longitude) {
        upsertUser({
          userId: data.userId, fullName: data.fullName,
          latitude: data.latitude, longitude: data.longitude,
          updatedAt: new Date().toISOString(), hasSOS: false, hasTamper: true,
        });
      }
    });

    socket.on('route:deviation', (data: SocketAlert) => {
      addAlert({ ...data, type: 'ROUTE_DEVIATION' });
      showAlertToast('ROUTE_DEVIATION', data);
    });

    socket.on('nearby:emergency', (data: SocketAlert) => {
      addAlert({ ...data, type: 'NEARBY_BROADCAST' });
      showAlertToast('NEARBY_BROADCAST', data);
    });

    socket.on('location:update', (data: { userId: string; latitude: number; longitude: number }) => {
      upsertUser({
        userId: data.userId,
        latitude: data.latitude,
        longitude: data.longitude,
        updatedAt: new Date().toISOString(),
        hasSOS: false,
        hasTamper: false,
      });
    });

    socketRef.current = socket;
    return () => { socket.disconnect(); setConnected(false); };
  }, [isAuthenticated]);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
