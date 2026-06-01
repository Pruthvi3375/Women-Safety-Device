import { prisma } from '../../config/database';
import { NotFoundError, ForbiddenError } from '../../shared/errors/AppError';
import { Role } from '@prisma/client';
import type { Server as SocketServer } from 'socket.io';

export class LocationService {
  private io: SocketServer | null = null;

  setSocketServer(io: SocketServer): void {
    this.io = io;
  }

  async recordLocation(
    userId: string,
    data: {
      latitude: number;
      longitude: number;
      accuracy?: number;
      speed?: number;
      heading?: number;
      altitude?: number;
    }
  ) {
    const [track] = await prisma.$transaction([
      prisma.locationTrack.create({
        data: { userId, ...data },
      }),
      prisma.user.update({
        where: { id: userId },
        data: {
          lastLatitude: data.latitude,
          lastLongitude: data.longitude,
          lastLocationAt: new Date(),
        },
      }),
    ]);

    const payload = {
      userId,
      latitude: data.latitude,
      longitude: data.longitude,
      accuracy: data.accuracy,
      recordedAt: track.recordedAt.toISOString(),
    };

    this.io?.to(`tracking:${userId}`).emit('location:update', payload);
    this.io?.to('role:PROTECTION_TEAM').emit('location:update', payload);

    return track;
  }

  async getHistory(userId: string, requesterId: string, requesterRole: Role, limit = 50) {
    if (requesterRole === Role.USER && userId !== requesterId) {
      throw new ForbiddenError();
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    return prisma.locationTrack.findMany({
      where: { userId },
      orderBy: { recordedAt: 'desc' },
      take: limit,
    });
  }

  async getLastKnown(userId: string, requesterId: string, requesterRole: Role) {
    if (requesterRole === Role.USER && userId !== requesterId) {
      throw new ForbiddenError();
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        lastLatitude: true,
        lastLongitude: true,
        lastLocationAt: true,
      },
    });
    if (!user) throw new NotFoundError('User not found');
    return user;
  }
}

export const locationService = new LocationService();
