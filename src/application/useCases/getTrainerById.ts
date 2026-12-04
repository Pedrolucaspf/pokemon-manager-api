import { NotFoundError } from '@domain/errors/not-found-error';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { GetTrainerResponseDTO } from './getTrainerByEmail';

export class GetTrainerByIdUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute(email: string): Promise<GetTrainerResponseDTO> {
    const trainer = await this.trainerRepository.findById(email);
    if (trainer) {
      return {
        id: trainer.id,
        name: trainer.name,
        email: trainer.email,
        city: trainer.city,
        role: trainer.role,
      };
    } else {
      throw new NotFoundError('Treinador');
    }
  }
}
