// src/infrastructure/http/controllers/auth-advanced.controller.ts
import { Request, Response, NextFunction } from 'express';
import { GetCurrentUserUseCase } from '@application/getCurrentUser';
import { RefreshTokenUseCase } from '@application/useCases/refreshToken';
import { TokenRepository } from '@domain/repositories/token-repository';

export class AuthAdvancedController {
  constructor(
    private readonly getCurrentUserUseCase: GetCurrentUserUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly tokenRepository: TokenRepository,
  ) {}

  // GET /auth/me
  async me(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> {
    try {
      const userId = req.user!.id;
      const user = await this.getCurrentUserUseCase.execute(userId);
      return res.status(200).json({ data: user });
    } catch (error) {
      next(error);
    }
  }

  // POST /auth/refresh-token
  async refreshToken(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> {
    try {
      const { refreshToken } = req.body;
      const result = await this.refreshTokenUseCase.execute({ refreshToken });
      return res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  }

  // POST /auth/logout
  async logout(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> {
    try {
      const authHeader = req.headers.authorization;
      if (authHeader) {
        const [, token] = authHeader.split(' ');
        // Adiciona na Blacklist por 15 minutos (900s)
        await this.tokenRepository.invalidateToken(token, 900);
      }

      return res.status(200).json({ message: 'Sessão encerrada com sucesso!' });
    } catch (error) {
      next(error);
    }
  }
}
