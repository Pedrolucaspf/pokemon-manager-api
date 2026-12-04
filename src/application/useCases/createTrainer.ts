import { Trainer } from '@domain/entities/trainer';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { HashProvider } from '@domain/providers/hash.provider';
import { ConflictError } from '@domain/errors/conflict-error';

interface CreateTrainerDTO {
  name: string;
  email: string;
  city: string;
  password: string;
}

export class CreateTrainerUseCase {
  constructor(
    private TrainerRepository: ITrainerRepository,
    private hashProvider: HashProvider,
  ) {}

  async execute(data: CreateTrainerDTO): Promise<Trainer> {
    const TrainerAlreadyExists = await this.TrainerRepository.findByEmail(data.email);

    if (TrainerAlreadyExists) {
      throw new ConflictError('Trainer com este email já está cadastrado.');
    }

    // Segurança: Criptografa a senha antes de instanciar o Domínio
    const hashedPassword = await this.hashProvider.generateHash(data.password);

    const newTrainer = new Trainer({
      name: data.name,
      email: data.email,
      city: data.city,
      password: hashedPassword,
      role: 'USER',
    });

    const trainerFromDb = await this.TrainerRepository.create(newTrainer);
    return trainerFromDb;
  }
}
