import { TokenRepository } from '@domain/repositories/token-repository';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { sign } from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { env } from '@infrastructure/config/env';

interface RefreshTokenDTO {
  refreshToken: string;
}

interface RefreshTokenResponse {
  token: string;
  refreshToken: string;
}

export class RefreshTokenUseCase {
  constructor(
    private readonly tokenRepository: TokenRepository,
    private readonly trainerRepository: ITrainerRepository,
  ) {}

  async execute({
    refreshToken,
  }: RefreshTokenDTO): Promise<RefreshTokenResponse> {
    // 1. Busca o Refresh Token no banco
    const storedToken =
      await this.tokenRepository.findRefreshToken(refreshToken);

    if (!storedToken) {
      throw new UnauthorizedError('Refresh Token inválido');
    }

    // 2. Valida se expirou
    if (new Date() > storedToken.expiresIn) {
      await this.tokenRepository.deleteRefreshTokenByTrainerId(
        storedToken.trainerId,
      );
      throw new UnauthorizedError(
        'Refresh Token expirado. Faça login novamente.',
      );
    }

    // 3. Busca o usuário associado
    const trainer = await this.trainerRepository.findById(
      storedToken.trainerId,
    );
    if (!trainer) {
      throw new UnauthorizedError('Usuário não encontrado');
    }

    // 4. Gera novo Access Token JWT curto (15 min)
    const jwtSecret = env.JWT_SECRET || 'default_secret';
    const newToken = sign({ role: trainer.role }, jwtSecret, {
      subject: trainer.id,
      expiresIn: '15m',
    });

    // 5. Rotação de Refresh Token (Emite um novo e queima o anterior)
    const newRefreshTokenString = randomUUID();
    const expiresInDays = 7;
    const expiresDate = new Date();
    expiresDate.setDate(expiresDate.getDate() + expiresInDays);

    await this.tokenRepository.createRefreshToken(
      trainer.id!,
      newRefreshTokenString,
      expiresDate,
    );

    return {
      token: newToken,
      refreshToken: newRefreshTokenString,
    };
  }
}
