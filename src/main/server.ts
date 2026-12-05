// eslint-disable no-console
import { env } from '../infrastructure/config/env';
import { prisma } from '@infrastructure/database/prisma/client';
import pinoHttp from 'pino-http';
import { logger } from '@infrastructure/observability/logger';
import express, { Express } from 'express';
import { setupSwagger } from '@main/config/swagger';
import { routes } from '@infrastructure/http/routes';
import { errorHandler } from '@infrastructure/http/middlewares/errorHandler';
import helmet from 'helmet';
import cors from 'cors';
import { helmetOptions } from '@infrastructure/http/config/helmet-options';
import { corsOptions } from '@infrastructure/http/config/cors-options';
import { apiRateLimiter, authRateLimiter } from '@infrastructure/http/middlewares/rate-limiter';
import { sanitizeRequest } from '@infrastructure/http/middlewares/sanitize-request';
const app: Express = express();
app.set('trust proxy', 1);

/* -------------------------------------------------------------------------- */
/* [PONTO 1] HEADERS DEFENSIVOS COM HELMET                                    */
/* -------------------------------------------------------------------------- */
// Aplica HSTS, No-Sniff, Frameguard (anti-clickjacking) e libera assets do Swagger
app.use(helmet(helmetOptions));

/* -------------------------------------------------------------------------- */
/* [PONTO 2] ISOLAMENTO DE ORIGEM (CORS RESTRICTIVO)                         */
/* -------------------------------------------------------------------------- */
// Limita o consumo do navegador à whitelist permitida (FRONTEND_URL)
app.use(cors(corsOptions));

app.use(
  pinoHttp({
    logger,
    autoLogging: {
      ignore: (req) => req.url === 'api/v1/health',
    },
  }),
);

/* -------------------------------------------------------------------------- */
/* [PONTO 3] RATE LIMITING GLOBAL (ANTI-DOS)                                  */
/* -------------------------------------------------------------------------- */
// Limita requisições por IP na borda antes de alocar memória com parse de body
app.use('/api', apiRateLimiter);

/* -------------------------------------------------------------------------- */
/* BODY PARSERS COM LIMITE DE CARGA                                           */
/* -------------------------------------------------------------------------- */
// Evita exaustão de buffer com payloads gigantescos
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

/* -------------------------------------------------------------------------- */
/* [PONTO 4] SANITIZAÇÃO DE ENTRADA (ANTI-XSS & ANTI-NOSQL INJECTION)         */
/* -------------------------------------------------------------------------- */
// Remove operadores de injeção ($ e .) e higieniza tags HTML em body, query e params
app.use(sanitizeRequest);

// 1. Documentação Swagger
setupSwagger(app);

/* -------------------------------------------------------------------------- */
/* [PONTO 3.B] RATE LIMITING ESTRITO PARA ENDPOINTS SENSÍVEIS (ANTI-BRUTE)    */
/* -------------------------------------------------------------------------- */
// Limita tentativas consecutivas de autenticação a no máximo 5 requisições por janela
app.use('/api/v1/auth/sessions', authRateLimiter);
app.use('/api/v1/auth/refresh-token', authRateLimiter);
app.use('/api/v1/trainers/authenticate', authRateLimiter);

app.use('/api/v1', routes);

// 3. Middleware Global de Erros (OBRIGATORIAMENTE NO FINAL)
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(env.PORT, '0.0.0.0', () => {
    logger.info(`🚀 [server]: Servidor rodando em http://localhost:${env.PORT} (${env.NODE_ENV})`);
    logger.info(`📖 [docs]: Swagger rodando em http://localhost:${env.PORT}/api/docs`);
  });

  // Função de encerramento gracioso
  async function gracefulShutdown(signal: string): Promise<void> {
    console.warn(`\n⚠️ Sinal ${signal} recebido. Encerrando servidor HTTP e conexões...`);

    server.close(async () => {
      await prisma.$disconnect();
      console.warn('✅ Conexões encerradas com segurança. Processo finalizado.');
      process.exit(0);
    });

    // Força encerramento após 10 segundos caso alguma conexão fique presa
    setTimeout(() => {
      console.error('❌ Tempo limite de encerramento excedido. Forçando saída.');
      process.exit(1);
    }, 10000);
  }

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

export { app };
