import { prisma } from '../../config/database';
import { NotFoundError } from '../../shared/errors/AppError';

export class GuardianService {
  async list(userId: string) {
    return prisma.guardian.findMany({
      where: { userId },
      orderBy: [{ isPrimary: 'desc' }, { createdAt: 'asc' }],
    });
  }

  async create(
    userId: string,
    data: {
      name: string;
      phone: string;
      email?: string;
      relationship?: string;
      isPrimary?: boolean;
      notifyOnSos?: boolean;
      guardianId?: string;
    }
  ) {
    if (data.isPrimary) {
      await prisma.guardian.updateMany({
        where: { userId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    return prisma.guardian.create({
      data: { userId, ...data },
    });
  }

  async update(
    userId: string,
    guardianId: string,
    data: Partial<{
      name: string;
      phone: string;
      email: string;
      relationship: string;
      isPrimary: boolean;
      notifyOnSos: boolean;
    }>
  ) {
    const guardian = await this.getOwned(userId, guardianId);
    if (data.isPrimary) {
      await prisma.guardian.updateMany({
        where: { userId, isPrimary: true },
        data: { isPrimary: false },
      });
    }
    return prisma.guardian.update({ where: { id: guardian.id }, data });
  }

  async remove(userId: string, guardianId: string) {
    const guardian = await this.getOwned(userId, guardianId);
    await prisma.guardian.delete({ where: { id: guardian.id } });
  }

  private async getOwned(userId: string, guardianId: string) {
    const guardian = await prisma.guardian.findFirst({
      where: { id: guardianId, userId },
    });
    if (!guardian) throw new NotFoundError('Guardian not found');
    return guardian;
  }

  async getGuardianFcmTokens(userId: string): Promise<string[]> {
    const guardians = await prisma.guardian.findMany({
      where: { userId, notifyOnSos: true },
      include: { guardianUser: true },
    });

    const tokens: string[] = [];
    for (const g of guardians) {
      if (g.guardianUser?.fcmToken) tokens.push(g.guardianUser.fcmToken);
    }
    return tokens;
  }
}
