import { Trainer, UserRole } from '@domain/entities/trainer';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { NotFoundError } from '@domain/errors/not-found-error';
import { BadRequestError } from '@domain/errors/bad-request-error';
import { UnprocessableError } from '@domain/errors/unprocessable-error';

export class UpdateTrainerRoleUseCase {
  constructor(private TrainerRepository: ITrainerRepository) {}

  async execute(id: string, role: UserRole): Promise<Trainer> {
    const trainer = await this.TrainerRepository.findById(id);

    if (!trainer) {
      throw new NotFoundError('Treinador');
    }

    if (!role) {
      throw new BadRequestError('É necessário especificar o novo papel.');
    }

    if (role != 'ADMIN' && role != 'USER') {
      throw new UnprocessableError('Papel inválido.');
    }

    const newTrainer = new Trainer({
      name: trainer.name,
      email: trainer.email,
      city: trainer.city,
      password: trainer.password,
      role: role,
    });

    await this.TrainerRepository.update(newTrainer);
    return newTrainer;
  }
}
