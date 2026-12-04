import { Trainer } from '@domain/entities/trainer';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { Trainer as PrismaTrainer } from '../../../../generated/prisma/client';
import { prisma } from './client';
import { PrismaTrainerMapper } from './prismaTrainer.mapper';

export class PrismaTrainerRepository implements ITrainerRepository {
  async create(trainer: Trainer): Promise<Trainer> {
    const data = PrismaTrainerMapper.toPrisma(trainer);
    const created = await prisma.trainer.create({ data });
    return PrismaTrainerMapper.toDomain(created);
  }

  async update(trainer: Trainer): Promise<void> {
    await prisma.trainer.update({
      where: { email: trainer.email },
      data: {
        name: trainer.name,
        city: trainer.city,
        password: trainer.password,
        role: trainer.role,
      },
    });
  }

  async delete(email: string): Promise<void> {
    await prisma.trainer.delete({
      where: {
        email: email,
      },
    });
  }

  async findAll(): Promise<Trainer[]> {
    const trainersRaw = await prisma.trainer.findMany();

    return trainersRaw.map((row: PrismaTrainer) =>
      PrismaTrainerMapper.toDomain(row),
    );
  }

  async findByEmail(email: string): Promise<Trainer | null> {
    const row = await prisma.trainer.findUnique({
      where: { email: email },
    });

    if (!row) {
      return null;
    }

    return PrismaTrainerMapper.toDomain(row);
  }

  async findById(id: string): Promise<Trainer | null> {
    const row = await prisma.trainer.findUnique({
      where: { id: id },
    });

    if (!row) {
      return null;
    }

    return PrismaTrainerMapper.toDomain(row);
  }

  async searchByName(name: string): Promise<Trainer[]> {
    const trainersRaw = await prisma.trainer.findMany({
      where: {
        name: {
          contains: name,
          mode: 'insensitive',
        },
      },
    });

    return trainersRaw.map((row: PrismaTrainer) =>
      PrismaTrainerMapper.toDomain(row),
    );
  }
}
