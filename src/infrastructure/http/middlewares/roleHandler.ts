import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';

export const roleHandler = (roles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Usuário não autenticado');
    }

    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError('Acesso não autorizado para este recurso');
    }

    return next();
  };
};
