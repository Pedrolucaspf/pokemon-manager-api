import { NotFoundError } from '@domain/errors/not-found-error';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { UserRole } from '@domain/entities/trainer';

export interface GetTrainerResponseDTO {
  id?: string;
  name: string;
  email: string;
  city: string;
  role: UserRole;
  createdAt?: Date;
  updatedAt?: Date;
}

export class GetTrainerByEmailUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute(email: string): Promise<GetTrainerResponseDTO> {
    const trainer = await this.trainerRepository.findByEmail(email);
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
