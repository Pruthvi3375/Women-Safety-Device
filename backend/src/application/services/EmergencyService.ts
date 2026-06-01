import { IncidentStatus, IncidentType, Role, AlertSeverity } from '@prisma/client';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { NotFoundError, ForbiddenError } from '../../shared/errors/AppError';
import { haversineDistanceMeters } from '../../shared/utils/geo';
import { notificationService } from '../../infrastructure/notifications/NotificationService';
import { GuardianService } from './GuardianService';
import type { Server as SocketServer } from 'socket.io';

const guardianService = new GuardianService();

export class EmergencyService {
  private io: SocketServer | null = null;

  setSocketServer(io: SocketServer): void {
    this.io = io;
  }

  async triggerSos(
    userId: string,
    data: { latitude: number; longitude: number; message?: string; address?: string }
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    const incident = await prisma.emergencyIncident.create({
      data: {
        userId,
        type: IncidentType.SOS,
        severity: AlertSeverity.CRITICAL,
        latitude: data.latitude,
        longitude: data.longitude,
        message: data.message,
        address: data.address,
      },
    });

    await this.updateUserLocation(userId, data.latitude, data.longitude);

    const payload = {
      incidentId: incident.id,
      type: 'SOS',
      userId,
      fullName: user.fullName,
      latitude: data.latitude,
      longitude: data.longitude,
      message: data.message,
      timestamp: incident.createdAt.toISOString(),
    };

    this.emitAlert(`user:${userId}`, 'sos:triggered', payload);
    this.emitAlert('role:PROTECTION_TEAM', 'sos:triggered', payload);
    this.emitAlert('role:ADMIN', 'sos:triggered', payload);

    const guardianTokens = await guardianService.getGuardianFcmTokens(userId);
    await notificationService.sendToMany(guardianTokens, {
      title: 'SOS Alert',
      body: `${user.fullName} triggered an emergency SOS`,
      data: {
        type: 'SOS',
        incidentId: incident.id,
        latitude: String(data.latitude),
        longitude: String(data.longitude),
      },
    });

    return incident;
  }

  async reportTamper(
    userId: string,
    data: { deviceId: string; latitude?: number; longitude?: number; details?: string }
  ) {
    const device = await prisma.device.findFirst({
      where: { id: data.deviceId, userId },
    });
    if (!device) throw new NotFoundError('Device not found');

    const tamper = await prisma.tamperAlert.create({
      data: {
        deviceId: data.deviceId,
        userId,
        latitude: data.latitude,
        longitude: data.longitude,
        details: data.details,
      },
    });

    const incident = await prisma.emergencyIncident.create({
      data: {
        userId,
        type: IncidentType.TAMPER,
        severity: AlertSeverity.HIGH,
        latitude: data.latitude,
        longitude: data.longitude,
        message: data.details ?? 'Device tamper detected',
        metadata: JSON.stringify({ tamperId: tamper.id, deviceId: device.deviceId }),
      },
    });

    const payload = {
      incidentId: incident.id,
      tamperId: tamper.id,
      deviceId: device.deviceId,
      userId,
      latitude: data.latitude,
      longitude: data.longitude,
    };

    this.emitAlert(`user:${userId}`, 'tamper:alert', payload);
    this.emitAlert('role:PROTECTION_TEAM', 'tamper:alert', payload);

    return { tamper, incident };
  }

  async nearbyBroadcast(
    userId: string,
    data: {
      latitude: number;
      longitude: number;
      message?: string;
      radiusMeters?: number;
    }
  ) {
    const radius = data.radiusMeters ?? env.NEARBY_BROADCAST_RADIUS_METERS;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    const allUsers = await prisma.user.findMany({
      where: {
        id: { not: userId },
        isActive: true,
        lastLatitude: { not: null },
        lastLongitude: { not: null },
      },
      select: {
        id: true,
        fullName: true,
        lastLatitude: true,
        lastLongitude: true,
        fcmToken: true,
      },
    });

    const nearby = allUsers.filter((u) => {
      if (u.lastLatitude == null || u.lastLongitude == null) return false;
      return (
        haversineDistanceMeters(data.latitude, data.longitude, u.lastLatitude, u.lastLongitude) <=
        radius
      );
    });

    const incident = await prisma.emergencyIncident.create({
      data: {
        userId,
        type: IncidentType.NEARBY_BROADCAST,
        severity: AlertSeverity.HIGH,
        latitude: data.latitude,
        longitude: data.longitude,
        message: data.message ?? 'Nearby emergency — assistance needed',
        metadata: JSON.stringify({ nearbyCount: nearby.length, radius }),
      },
    });

    const alertPayload = {
      incidentId: incident.id,
      userId,
      fullName: user.fullName,
      latitude: data.latitude,
      longitude: data.longitude,
      message: data.message,
    };

    for (const n of nearby) {
      this.emitAlert(`user:${n.id}`, 'nearby:emergency', alertPayload);
    }

    const tokens = nearby.map((n) => n.fcmToken).filter((t): t is string => !!t);
    await notificationService.sendToMany(tokens, {
      title: 'Nearby Emergency',
      body: `Emergency reported near your location by ${user.fullName}`,
      data: { type: 'NEARBY_BROADCAST', incidentId: incident.id },
    });

    return { incident, notifiedCount: nearby.length };
  }

  async listIncidents(
    requesterId: string,
    requesterRole: Role,
    filters: {
      page: number;
      limit: number;
      status?: IncidentStatus;
      type?: IncidentType;
      userId?: string;
    }
  ) {
    const where: {
      status?: IncidentStatus;
      type?: IncidentType;
      userId?: string;
    } = {};

    if (filters.status) where.status = filters.status;
    if (filters.type) where.type = filters.type;

    if (requesterRole === Role.USER) {
      where.userId = requesterId;
    } else if (filters.userId) {
      where.userId = filters.userId;
    }

    const skip = (filters.page - 1) * filters.limit;
    const [items, total] = await Promise.all([
      prisma.emergencyIncident.findMany({
        where,
        skip,
        take: filters.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, fullName: true, email: true, phone: true } },
        },
      }),
      prisma.emergencyIncident.count({ where }),
    ]);

    return { items, total, page: filters.page, limit: filters.limit };
  }

  async updateIncidentStatus(
    incidentId: string,
    requesterId: string,
    requesterRole: Role,
    status: IncidentStatus
  ) {
    const incident = await prisma.emergencyIncident.findUnique({
      where: { id: incidentId },
    });
    if (!incident) throw new NotFoundError('Incident not found');

    const canUpdate =
      requesterRole === Role.ADMIN ||
      requesterRole === Role.PROTECTION_TEAM ||
      incident.userId === requesterId;

    if (!canUpdate) throw new ForbiddenError();

    const updated = await prisma.emergencyIncident.update({
      where: { id: incidentId },
      data: {
        status,
        resolvedAt: status === IncidentStatus.RESOLVED ? new Date() : undefined,
        resolvedBy: requesterId,
      },
    });

    this.emitAlert(`user:${incident.userId}`, 'incident:updated', {
      incidentId,
      status,
    });

    return updated;
  }

  async getIncident(incidentId: string, requesterId: string, requesterRole: Role) {
    const incident = await prisma.emergencyIncident.findUnique({
      where: { id: incidentId },
      include: {
        user: { select: { id: true, fullName: true, email: true, phone: true } },
      },
    });
    if (!incident) throw new NotFoundError('Incident not found');

    if (
      requesterRole === Role.USER &&
      incident.userId !== requesterId
    ) {
      throw new ForbiddenError();
    }

    return incident;
  }

  private async updateUserLocation(userId: string, lat: number, lon: number) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        lastLatitude: lat,
        lastLongitude: lon,
        lastLocationAt: new Date(),
      },
    });
  }

  private emitAlert(room: string, event: string, payload: unknown) {
    this.io?.to(room).emit(event, payload);
  }
}

export const emergencyService = new EmergencyService();
