import {
  TokenRepository,
  RefreshTokenData,
} from '@domain/repositories/token-repository';
import { prisma } from './client';

export class PrismaTokenRepository implements TokenRepository {
  // Armazenamento em memória efêmero para a Blacklist de Access Tokens
  private static blacklist = new Set<string>();

  async createRefreshToken(
    trainerId: string,
    token: string,
    expiresIn: Date,
  ): Promise<RefreshTokenData> {
    // Remove tokens antigos do mesmo usuário para manter apenas uma sessão ativa por simplicidade
    await this.deleteRefreshTokenByTrainerId(trainerId);

    const refreshToken = await prisma.refreshToken.create({
      data: {
        trainerId,
        token,
        expiresIn,
      },
    });

    return refreshToken;
  }

  async findRefreshToken(token: string): Promise<RefreshTokenData | null> {
    const refreshToken = await prisma.refreshToken.findUnique({
      where: { token: token },
    });

    return refreshToken;
  }

  async deleteRefreshTokenByTrainerId(trainerId: string): Promise<void> {
    await prisma.refreshToken.deleteMany({
      where: { trainerId },
    });
  }

  async invalidateToken(token: string, ttlInSeconds: number): Promise<void> {
    PrismaTokenRepository.blacklist.add(token);

    // Remove automaticamente da memória após o TTL (tempo restante de vida do JWT)
    setTimeout(() => {
      PrismaTokenRepository.blacklist.delete(token);
    }, ttlInSeconds * 1000);
  }

  async isTokenInvalidated(token: string): Promise<boolean> {
    return PrismaTokenRepository.blacklist.has(token);
  }
}
