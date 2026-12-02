import { AppError } from './app.error';

export class ForbiddenError extends AppError {
  constructor(message = 'Acesso não autorizado', details?: unknown) {
    super(message, 403, details);
  }
}
