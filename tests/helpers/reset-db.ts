import { prisma } from '@infrastructure/database/prisma/client';

export async function resetDatabase(): Promise<void> {
  await prisma.$transaction([
    prisma.refreshToken.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}
