import { IncidentType, AlertSeverity } from '@prisma/client';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { NotFoundError } from '../../shared/errors/AppError';
import { minDistanceToRouteMeters } from '../../shared/utils/geo';
import type { Server as SocketServer } from 'socket.io';

export interface Waypoint {
  latitude: number;
  longitude: number;
}

export class RouteService {
  private io: SocketServer | null = null;

  setSocketServer(io: SocketServer): void {
    this.io = io;
  }

  async create(userId: string, name: string, waypoints: Waypoint[], isActive = true) {
    return prisma.monitoredRoute.create({
      data: {
        userId,
        name,
        waypoints: JSON.stringify(waypoints),
        isActive,
      },
    });
  }

  async list(userId: string) {
    return prisma.monitoredRoute.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async get(userId: string, routeId: string) {
    const route = await prisma.monitoredRoute.findFirst({
      where: { id: routeId, userId },
    });
    if (!route) throw new NotFoundError('Route not found');
    return { ...route, waypoints: JSON.parse(route.waypoints) as Waypoint[] };
  }

  async checkDeviation(
    userId: string,
    routeId: string,
    latitude: number,
    longitude: number
  ) {
    const route = await prisma.monitoredRoute.findFirst({
      where: { id: routeId, userId, isActive: true },
    });
    if (!route) throw new NotFoundError('Active route not found');

    const waypoints = JSON.parse(route.waypoints) as Waypoint[];
    const distance = minDistanceToRouteMeters(latitude, longitude, waypoints);
    const threshold = env.ROUTE_DEVIATION_THRESHOLD_METERS;
    const deviated = distance > threshold;

    if (deviated) {
      const incident = await prisma.emergencyIncident.create({
        data: {
          userId,
          type: IncidentType.ROUTE_DEVIATION,
          severity: AlertSeverity.MEDIUM,
          latitude,
          longitude,
          message: `Deviated ${Math.round(distance)}m from route "${route.name}"`,
          metadata: JSON.stringify({ routeId, distance, threshold }),
        },
      });

      this.io?.to(`user:${userId}`).emit('route:deviation', {
        routeId,
        incidentId: incident.id,
        distance,
        threshold,
      });
      this.io?.to('role:PROTECTION_TEAM').emit('route:deviation', {
        userId,
        routeId,
        incidentId: incident.id,
        distance,
      });

      return { deviated: true, distance, threshold, incident };
    }

    return { deviated: false, distance, threshold };
  }

  async deactivate(userId: string, routeId: string) {
    const route = await prisma.monitoredRoute.findFirst({
      where: { id: routeId, userId },
    });
    if (!route) throw new NotFoundError('Route not found');
    return prisma.monitoredRoute.update({
      where: { id: routeId },
      data: { isActive: false },
    });
  }
}

export const routeService = new RouteService();
