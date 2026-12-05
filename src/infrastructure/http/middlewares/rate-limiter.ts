import rateLimit from 'express-rate-limit';

// Limitador global para rotas gerais da API
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Janela de 15 minutos
  max: 100, // Limite de 100 requisições por IP por janela
  standardHeaders: true, // Retorna headers 'RateLimit-*'
  legacyHeaders: false,
  skip: (req) => req.originalUrl === '/api/v1/health',
  message: {
    status: 'error',
    message: 'Muitas requisições originadas deste IP. Tente novamente em 15 minutos.',
  },
});

// Limitador estrito para rotas sensíveis (Login / Autenticação)
export const authRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // Janela de 5 minutos
  max: 5, // Apenas 5 tentativas consecutivas antes de bloquear
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Muitas tentativas de autenticação. Tente novamente em 5 minutos.',
  },
});
