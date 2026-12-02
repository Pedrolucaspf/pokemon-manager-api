import { ListTrainersUseCase } from '@application/useCases/listTrainers';
import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { TrainerController } from '@infrastructure/http/controllers/trainer.controller';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prismaTrainer.repository';
import { GetTrainerByEmailUseCase } from '@application/useCases/getTrainerByEmail';
import { UpdateTrainerUseCase } from '@application/useCases/updateTrainer';
import { DeleteTrainerUseCase } from '@application/useCases/deleteTrainer';
import { AuthenticateTrainerUseCase } from '@application/useCases/authenticateTrainer';
import { UpdateTrainerRoleUseCase } from '@application/useCases/updateTrainerRole';
import { BcryptHashProvider } from '@infrastructure/providers/bcryptHash.provider';

// Repositório compartilhado (Singleton em memória durante o runtime)
const trainerRepository = new PrismaTrainerRepository();

export function makeTrainerController(): TrainerController {
  const hashProvider = new BcryptHashProvider();

  const listTrainersUseCase = new ListTrainersUseCase(trainerRepository);
  const createTrainerUseCase = new CreateTrainerUseCase(
    trainerRepository,
    hashProvider,
  );
  const getTrainerByEmailUseCase = new GetTrainerByEmailUseCase(
    trainerRepository,
  );
  const updateTrainerUseCase = new UpdateTrainerUseCase(trainerRepository);
  const deleteTrainerUseCase = new DeleteTrainerUseCase(trainerRepository);
  const authenticateTrainerUseCase = new AuthenticateTrainerUseCase(
    trainerRepository,
    hashProvider,
  );

  const updateTrainerRoleUseCase = new UpdateTrainerRoleUseCase(
    trainerRepository,
  );

  return new TrainerController(
    listTrainersUseCase,
    createTrainerUseCase,
    getTrainerByEmailUseCase,
    updateTrainerUseCase,
    deleteTrainerUseCase,
    authenticateTrainerUseCase,
    updateTrainerRoleUseCase,
  );
}
