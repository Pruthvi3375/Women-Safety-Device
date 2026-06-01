import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Admin@123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@safety.local' },
    update: {},
    create: {
      email: 'admin@safety.local',
      passwordHash,
      fullName: 'System Admin',
      phone: '+10000000001',
      role: Role.ADMIN,
    },
  });

  const protection = await prisma.user.upsert({
    where: { email: 'protection@safety.local' },
    update: {},
    create: {
      email: 'protection@safety.local',
      passwordHash,
      fullName: 'Protection Team Lead',
      phone: '+10000000002',
      role: Role.PROTECTION_TEAM,
    },
  });

  const userPassword = await bcrypt.hash('User@123', 12);
  const demoUser = await prisma.user.upsert({
    where: { email: 'user@safety.local' },
    update: {},
    create: {
      email: 'user@safety.local',
      passwordHash: userPassword,
      fullName: 'Demo User',
      phone: '+10000000003',
      role: Role.USER,
      lastLatitude: 28.6139,
      lastLongitude: 77.209,
    },
  });

  await prisma.guardian.upsert({
    where: { id: 'seed-guardian-1' },
    update: {},
    create: {
      id: 'seed-guardian-1',
      userId: demoUser.id,
      name: 'Jane Guardian',
      phone: '+10000000004',
      email: 'guardian@example.com',
      relationship: 'Sister',
      isPrimary: true,
    },
  });

  console.log('Seed completed:', { admin: admin.email, protection: protection.email, user: demoUser.email });
  console.log('Default passwords: Admin@123 / User@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
