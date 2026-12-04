import { Trainer } from '@domain/entities/trainer';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { NotFoundError } from '@domain/errors/not-found-error';
import { BadRequestError } from '@domain/errors/bad-request-error';

export class UpdateTrainerUseCase {
  constructor(private TrainerRepository: ITrainerRepository) {}

  async execute(
    name: string,
    email: string,
    city: string,
    password: string,
  ): Promise<Trainer> {
    const trainer = await this.TrainerRepository.findByEmail(email);

    if (!trainer) {
      throw new NotFoundError('Treinador');
    }

    if (!name && !city && !password) {
      throw new BadRequestError('Atualização vazia.');
    } else {
      if (!name) {
        name = trainer.name;
      }

      if (!city) {
        city = trainer.city;
      }

      if (!password) {
        password = trainer.password;
      }
    }

    const newTrainer = new Trainer({
      name: name,
      email: email,
      city: city,
      password: password,
    });

    await this.TrainerRepository.update(newTrainer);
    return newTrainer;
  }
}
