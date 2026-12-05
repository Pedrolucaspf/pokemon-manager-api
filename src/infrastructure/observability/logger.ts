import pino from 'pino';
import { env } from '@infrastructure/config/env';

export const logger = pino({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  // Mascara automaticamente credenciais caso algum objeto seja logado
  redact: {
    paths: ['req.headers.authorization', 'body.password', 'body.token', 'body.refreshToken'],
    censor: '[REDACTED]',
  },
  // Em desenvolvimento formata colorido; em produção emite JSON puro para stdout
  transport:
    env.NODE_ENV !== 'production'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        }
      : undefined,
});
