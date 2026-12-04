export interface RefreshTokenData {
  id: string;
  token: string;
  trainerId: string;
  expiresIn: Date;
}

export interface TokenRepository {
  // Operações de Refresh Token
  createRefreshToken(
    trainerId: string,
    token: string,
    expiresIn: Date,
  ): Promise<RefreshTokenData>;
  findRefreshToken(token: string): Promise<RefreshTokenData | null>;
  deleteRefreshTokenByTrainerId(trainerId: string): Promise<void>;

  // Operações de Blacklist (Invalidação de Access Tokens)
  invalidateToken(token: string, ttlInSeconds: number): Promise<void>;
  isTokenInvalidated(token: string): Promise<boolean>;
}
