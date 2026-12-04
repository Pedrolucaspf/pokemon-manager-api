import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { GetTrainerResponseDTO } from './useCases/getTrainerByEmail';
import { NotFoundError } from '@domain/errors/not-found-error';

export class GetCurrentUserUseCase {
  constructor(private readonly trainerRepository: ITrainerRepository) {}

  async execute(trainerId: string): Promise<GetTrainerResponseDTO> {
    const trainer = await this.trainerRepository.findById(trainerId);

    if (!trainer) {
      throw new NotFoundError('Usuário');
    }

    return {
      id: trainer.id!,
      name: trainer.name,
      email: trainer.email,
      city: trainer.city,
      role: trainer.role,
      createdAt: trainer.createdAt,
      updatedAt: trainer.updatedAt,
    };
  }
}
