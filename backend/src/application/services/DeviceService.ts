import { DeviceStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError';

export class DeviceService {
  async list(userId: string) {
    return prisma.device.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async pair(
    userId: string,
    data: { deviceId: string; name: string; model?: string; firmwareVer?: string }
  ) {
    const existing = await prisma.device.findUnique({
      where: { deviceId: data.deviceId },
    });

    if (existing && existing.userId !== userId) {
      throw new ConflictError('Device already paired to another account');
    }

    if (existing) {
      return prisma.device.update({
        where: { id: existing.id },
        data: {
          name: data.name,
          model: data.model,
          firmwareVer: data.firmwareVer,
          status: DeviceStatus.PAIRED,
          pairedAt: new Date(),
          lastSeenAt: new Date(),
        },
      });
    }

    return prisma.device.create({
      data: {
        userId,
        deviceId: data.deviceId,
        name: data.name,
        model: data.model,
        firmwareVer: data.firmwareVer,
        status: DeviceStatus.PAIRED,
        pairedAt: new Date(),
        lastSeenAt: new Date(),
      },
    });
  }

  async update(userId: string, id: string, data: Partial<{ name: string; batteryLevel: number; firmwareVer: string }>) {
    const device = await this.getOwned(userId, id);
    return prisma.device.update({
      where: { id: device.id },
      data: { ...data, lastSeenAt: new Date() },
    });
  }

  async unpair(userId: string, id: string) {
    const device = await this.getOwned(userId, id);
    return prisma.device.update({
      where: { id: device.id },
      data: { status: DeviceStatus.UNPAIRED },
    });
  }

  async heartbeat(userId: string, id: string, batteryLevel?: number) {
    const device = await this.getOwned(userId, id);
    return prisma.device.update({
      where: { id: device.id },
      data: {
        lastSeenAt: new Date(),
        status: DeviceStatus.PAIRED,
        batteryLevel: batteryLevel ?? device.batteryLevel,
      },
    });
  }

  private async getOwned(userId: string, id: string) {
    const device = await prisma.device.findFirst({ where: { id, userId } });
    if (!device) throw new NotFoundError('Device not found');
    return device;
  }
}
