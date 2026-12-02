import { Trainer as PrismaTrainer } from '../../../../generated/prisma/client';
import { Trainer } from '@domain/entities/trainer';

export class PrismaTrainerMapper {
  static toDomain(raw: PrismaTrainer): Trainer {
    if (raw.updatedAt == null) {
      return new Trainer({
        id: raw.id,
        name: raw.name,
        email: raw.email,
        city: raw.city,
        password: raw.password,
        role: raw.role as 'USER' | 'ADMIN',
        createdAt: raw.createdAt,
      });
    }

    return new Trainer({
      id: raw.id,
      name: raw.name,
      email: raw.email,
      city: raw.city,
      password: raw.password,
      role: raw.role as 'USER' | 'ADMIN',
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  static toPrisma(trainer: Trainer) {
    return {
      id: trainer.id,
      name: trainer.name,
      email: trainer.email,
      city: trainer.city,
      password: trainer.password,
      role: trainer.role,
    };
  }
}
