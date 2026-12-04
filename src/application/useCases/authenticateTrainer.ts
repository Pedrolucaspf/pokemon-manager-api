import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { HashProvider } from '@domain/providers/hash.provider';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { sign } from 'jsonwebtoken';
import { env } from '@infrastructure/config/env';

interface AuthenticateRequest {
  email: string;
  password: string;
}

interface AuthenticateResponse {
  trainer: {
    id?: string;
    name: string;
    email: string;
    city: string;
    role: string;
  };
  token: string;
}

export class AuthenticateTrainerUseCase {
  constructor(
    private readonly trainerRepository: ITrainerRepository,
    private readonly hashProvider: HashProvider,
  ) {}

  async execute({
    email,
    password,
  }: AuthenticateRequest): Promise<AuthenticateResponse> {
    const trainer = await this.trainerRepository.findByEmail(email);

    if (!trainer) {
      throw new UnauthorizedError('Credenciais inválidas');
    }

    const passwordMatched = await this.hashProvider.compareHash(
      password,
      trainer.password,
    );

    if (!passwordMatched) {
      throw new UnauthorizedError('Credenciais inválidas');
    }

    // Geração do JWT Token
    const jwtSecret = env.JWT_SECRET || 'default_secret';
    const token = sign({ role: trainer.role }, jwtSecret, {
      subject: trainer.id,
      expiresIn: '1d',
    });

    return {
      trainer: {
        id: trainer.id,
        name: trainer.name,
        email: trainer.email,
        city: trainer.city,
        role: trainer.role,
      },
      token,
    };
  }
}
