// tests/mocks/in-memory-token-repository.ts
import {
  TokenRepository,
  RefreshTokenData,
} from '@domain/repositories/token-repository';
import { randomUUID } from 'crypto';

export class InMemoryTokenRepository implements TokenRepository {
  public refreshTokens: RefreshTokenData[] = [];
  public blacklist: Set<string> = new Set();

  async createRefreshToken(
    userId: string,
    token: string,
    expiresIn: Date,
  ): Promise<RefreshTokenData> {
    await this.deleteRefreshTokenByTrainerId(userId);

    const record: RefreshTokenData = {
      id: randomUUID(),
      trainerId: userId,
      token,
      expiresIn,
    };

    this.refreshTokens.push(record);
    return record;
  }

  async findRefreshToken(token: string): Promise<RefreshTokenData | null> {
    return this.refreshTokens.find((item) => item.token === token) || null;
  }

  async deleteRefreshTokenByTrainerId(userId: string): Promise<void> {
    this.refreshTokens = this.refreshTokens.filter(
      (item) => item.trainerId !== userId,
    );
  }

  async invalidateToken(token: string, _ttlInSeconds: number): Promise<void> {
    this.blacklist.add(token);
  }

  async isTokenInvalidated(token: string): Promise<boolean> {
    return this.blacklist.has(token);
  }
}
