import { GetTrainerResponseDTO } from './getTrainerByEmail';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';

export class ListTrainersUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute(name?: string): Promise<GetTrainerResponseDTO[]> {
    let trainers;
    if (name) {
      trainers = await this.trainerRepository.searchByName(name);
    } else {
      trainers = await this.trainerRepository.findAll();
    }

    return trainers.map((trainer) => ({
      id: trainer.id,
      name: trainer.name,
      email: trainer.email,
      city: trainer.city,
      role: trainer.role,
      createdAt: trainer.createdAt,
      updatedAt: trainer.updatedAt,
    }));
  }
}
