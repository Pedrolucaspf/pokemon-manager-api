import { NextFunction, Request, Response } from 'express';
import { ListCapturesUseCase } from '@application/useCases/listCaptures';
import { CreateCaptureUseCase } from '@application/useCases/createCapture';
import { ReleasePokemonUseCase } from '@application/useCases/releasePokemon';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';

export class CaptureController {
  constructor(
    private listCapturesUseCase: ListCapturesUseCase,
    private createCaptureUseCase: CreateCaptureUseCase,
    private releasePokemonUseCase: ReleasePokemonUseCase,
  ) {}
  async create(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Autenticação necessária');
      }

      const { pokemonName } = req.body;
      const capture = await this.createCaptureUseCase.execute({
        trainerId: req.user?.id,
        pokemonName,
      });

      return res.status(201).json({
        message: 'Captura cadastrada com sucesso!',
        data: capture,
      });
    } catch (error) {
      next(error);
    }
  }

  async list(req: Request, res: Response): Promise<Response> {
    const { trainerId } = req.params;
    let captures;
    if (trainerId) {
      captures = await this.listCapturesUseCase.execute(String(trainerId));
    } else {
      captures = await this.listCapturesUseCase.execute();
    }

    const formattedCaptures = captures.map((capture) => ({
      id: capture.id,
      trainerId: capture.trainerId,
      pokemonName: capture.pokemonName,
      spriteUrl: capture.spriteUrl,
      base_experience: capture.base_experience,
      height: capture.height,
      weight: capture.weight,
    }));

    return res.status(200).json({ data: formattedCaptures });
  }

  async release(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> {
    try {
      const { captureId } = req.params;

      if (!req.user) {
        throw new UnauthorizedError('Autenticação necessária');
      }

      const capture = await this.releasePokemonUseCase.execute(
        String(captureId),
        req.user.id,
        req.user.role,
      );
      return res.status(200).json(capture);
    } catch (error) {
      next(error);
    }
  }
}
