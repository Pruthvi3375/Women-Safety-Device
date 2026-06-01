import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/auth.store';
import { useEmergencyStore } from '../store/emergency.store';
import { useLocationStore } from '../store/location.store';
import { NotificationService } from '../services/NotificationService';
import { getSocketUrl } from '../config/env';
import { SocketAlert } from '../types';

const SOCKET_URL = getSocketUrl();

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const accessToken = useAuthStore((s) => s.tokens?.accessToken);
  const addAlert = useEmergencyStore((s) => s.addAlert);

  useEffect(() => {
    if (!accessToken) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      return;
    }

    const socket = io(SOCKET_URL, {
      path: '/socket.io',
      auth: { token: accessToken },
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('[Socket] Connected:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });

    socket.on('sos:triggered', (data: SocketAlert) => {
      addAlert(data);
      NotificationService.showLocalNotification(
        'SOS Alert',
        `${data.fullName ?? 'Someone'} triggered an emergency SOS`
      );
    });

    socket.on('tamper:alert', (data: SocketAlert) => {
      addAlert({ ...data, type: 'TAMPER' });
      NotificationService.showLocalNotification('Tamper Alert', 'Device tamper detected');
    });

    socket.on('route:deviation', (data: SocketAlert) => {
      addAlert({ ...data, type: 'ROUTE_DEVIATION' });
      NotificationService.showLocalNotification('Route Alert', 'You have deviated from your route');
    });

    socket.on('nearby:emergency', (data: SocketAlert) => {
      addAlert({ ...data, type: 'NEARBY_BROADCAST' });
      NotificationService.showLocalNotification(
        'Nearby Emergency',
        `Emergency near your location by ${data.fullName ?? 'someone'}`
      );
    });

    socket.on('incident:updated', () => {
      // Incidents updated — caller can refresh
    });

    socketRef.current = socket;
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [accessToken]);

  return socketRef;
}
