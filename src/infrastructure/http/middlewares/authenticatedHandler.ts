import { Request, Response, NextFunction } from 'express';
import { verify } from 'jsonwebtoken';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { PrismaTokenRepository } from '@infrastructure/database/prisma/prisma-token.repository';
import { env } from '@infrastructure/config/env';

const tokenRepository = new PrismaTokenRepository();

export const ensureAuthenticated = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new UnauthorizedError('Token JWT não fornecido');
  }

  const [, token] = authHeader.split(' ');

  // 1. Checagem de Revogação (Blacklist)
  const isInvalidated = await tokenRepository.isTokenInvalidated(token);
  if (isInvalidated) {
    throw new UnauthorizedError('Sessão encerrada. Faça login novamente.');
  }

  // 2. Validação da Assinatura Criptográfica e Expiração
  try {
    const jwtSecret = env.JWT_SECRET || 'default_secret';
    const decoded = verify(token, jwtSecret) as { sub: string; role: string };

    req.user = {
      id: decoded.sub,
      role: decoded.role,
    };

    return next();
  } catch {
    throw new UnauthorizedError('Token JWT inválido ou expirado');
  }
};
