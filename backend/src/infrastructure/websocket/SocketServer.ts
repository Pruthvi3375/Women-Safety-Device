import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { env, corsOrigins } from '../../config/env';
import { AuthPayload } from '../../shared/types/express';
import { emergencyService } from '../../application/services/EmergencyService';
import { locationService } from '../../application/services/LocationService';
import { routeService } from '../../application/services/RouteService';

export function createSocketServer(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    path: env.SOCKET_PATH,
    cors: {
      origin: corsOrigins,
      methods: ['GET', 'POST'],
    },
  });

  emergencyService.setSocketServer(io);
  locationService.setSocketServer(io);
  routeService.setSocketServer(io);

  io.use((socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.toString().replace('Bearer ', '');

    if (!token) {
      next(new Error('Authentication required'));
      return;
    }

    try {
      const payload = jwt.verify(token, env.JWT_SECRET) as AuthPayload;
      socket.data.user = payload;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = socket.data.user as AuthPayload;
    const userId = user.userId;
    const role = user.role;

    socket.join(`user:${userId}`);
    socket.join(`role:${role}`);

    if (role === Role.PROTECTION_TEAM || role === Role.ADMIN) {
      socket.join('role:PROTECTION_TEAM');
      socket.join('role:ADMIN');
    }

    socket.on('tracking:subscribe', (targetUserId: string) => {
      if (
        role === Role.ADMIN ||
        role === Role.PROTECTION_TEAM ||
        targetUserId === userId
      ) {
        socket.join(`tracking:${targetUserId}`);
      }
    });

    socket.on('tracking:unsubscribe', (targetUserId: string) => {
      socket.leave(`tracking:${targetUserId}`);
    });

    socket.on('location:ping', (data: { latitude: number; longitude: number }) => {
      if (role === Role.USER && data?.latitude != null && data?.longitude != null) {
        locationService
          .recordLocation(userId, {
            latitude: data.latitude,
            longitude: data.longitude,
          })
          .catch((err) => console.error('[Socket] location:ping error', err));
      }
    });

    socket.emit('connected', {
      userId,
      role,
      rooms: [`user:${userId}`, `role:${role}`],
    });
  });

  return io;
}
