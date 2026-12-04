import { Request, Response, NextFunction } from 'express';
import mongoSanitize from 'express-mongo-sanitize';

/**
 * Remove tags HTML e atributos inline maliciosos de strings.
 */
function sanitizeString(value: string): string {
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove blocos <script>
    .replace(/<[^>]+>/g, '') // Remove tags HTML remanescentes
    .replace(/javascript:/gi, '') // Remove esquemas de pseudo-protocolo
    .replace(/on\w+\s*=/gi, ''); // Remove eventos inline como onload=, onerror=
}

/**
 * Percorre recursivamente o objeto/array aplicando a assepsia de strings.
 */
function deepSanitize(target: unknown): unknown {
  if (typeof target === 'string') {
    return sanitizeString(target);
  }

  if (Array.isArray(target)) {
    return target.map(deepSanitize);
  }

  if (target !== null && typeof target === 'object') {
    const sanitizedObj: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(target)) {
      sanitizedObj[key] = deepSanitize(value);
    }
    return sanitizedObj;
  }

  return target;
}

/**
 * Atualiza um objeto existente sem reatribuir sua referência (compatível com Express 5).
 */
function mutateObject(
  target: Record<string, unknown>,
  sanitized: Record<string, unknown>,
): void {
  for (const key of Object.keys(target)) {
    delete target[key];
  }
  Object.assign(target, sanitized);
}

/**
 * Middleware composto de sanitização profunda (NoSQL + XSS)
 */
export const sanitizeRequest = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const mongoOptions = { replaceWith: '_' };

  // 1. Sanitiza req.body (permite reatribuição)
  if (req.body && typeof req.body === 'object') {
    const noSqlClean = mongoSanitize.sanitize(req.body, mongoOptions);
    req.body = deepSanitize(noSqlClean);
  }

  // 2. Sanitiza req.query (mutação in-place para não quebrar o getter do Express 5)
  if (req.query && typeof req.query === 'object') {
    const noSqlClean = mongoSanitize.sanitize({ ...req.query }, mongoOptions);
    const xssClean = deepSanitize(noSqlClean) as Record<string, unknown>;
    mutateObject(req.query, xssClean);
  }

  // 3. Sanitiza req.params (mutação in-place por segurança)
  if (req.params && typeof req.params === 'object') {
    const noSqlClean = mongoSanitize.sanitize({ ...req.params }, mongoOptions);
    const xssClean = deepSanitize(noSqlClean) as Record<string, unknown>;
    mutateObject(req.params, xssClean);
  }

  next();
};
