// tests/mocks/in-memory-trainer-repository.ts
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { Trainer } from '@domain/entities/trainer';
import { randomUUID } from 'crypto';

export class InMemoryTrainerRepository implements ITrainerRepository {
  public items: Trainer[] = [];

  async create(trainer: Trainer): Promise<Trainer> {
    const trainerToSave = new Trainer({
      id: trainer.id || randomUUID(),
      name: trainer.name,
      email: trainer.email,
      city: trainer.city,
      password: trainer.password,
      role: trainer.role,
      createdAt: trainer.createdAt || new Date(),
    });

    this.items.push(trainerToSave);
    return trainerToSave;
  }

  async update(trainer: Trainer): Promise<void> {
    const trainer_index = this.items.findIndex((t) => t.id === trainer.id);
    this.items[trainer_index] = trainer;
  }

  async delete(email: string): Promise<void> {
    const trainer_index = this.items.findIndex((t) => t.email === email);
    this.items.splice(trainer_index, 1);
  }

  async findByEmail(email: string): Promise<Trainer | null> {
    const trainer = this.items.find((item) => item.email === email);
    return trainer || null;
  }

  async findById(id: string): Promise<Trainer | null> {
    const trainer = this.items.find((item) => item.id === id);
    return trainer || null;
  }

  async searchByName(name: string): Promise<Trainer[]> {
    const trainers = this.items.filter(
      (t) => t.name.toLowerCase() === String(name).toLowerCase(),
    );
    return trainers;
  }

  async findAll(): Promise<Trainer[]> {
    return this.items;
  }
}
