import { Capture } from '@domain/entities/capture';
import { ICaptureRepository } from '@domain/repositories/capture.repository';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { NotFoundError } from '@domain/errors/not-found-error';
import { ForbiddenError } from '@domain/errors/forbidden-error';

export class ReleasePokemonUseCase {
  constructor(
    private CaptureRepository: ICaptureRepository,
    private TrainerRepository: ITrainerRepository,
  ) {}

  async execute(
    id: string,
    requesterId: string,
    requesterRole: string,
  ): Promise<Capture> {
    const deletable = await this.CaptureRepository.findById(id);

    if (!deletable) {
      throw new NotFoundError('Registro de captura');
    }

    if (requesterRole == 'USER' && requesterId != deletable.trainerId) {
      throw new ForbiddenError(
        'Você não tem permissão para alterar pokemons de outro treinador.',
      );
    } else {
      await this.CaptureRepository.delete(id);
      return deletable;
    }
  }
}
