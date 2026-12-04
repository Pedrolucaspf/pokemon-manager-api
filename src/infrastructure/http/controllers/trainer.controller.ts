import { NextFunction, Request, Response } from 'express';
import { ListTrainersUseCase } from '@application/useCases/listTrainers';
import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { GetTrainerByEmailUseCase } from '@application/useCases/getTrainerByEmail';
import { UpdateTrainerUseCase } from '@application/useCases/updateTrainer';
import { DeleteTrainerUseCase } from '@application/useCases/deleteTrainer';
import { AuthenticateTrainerUseCase } from '@application/useCases/authenticateTrainer';
import { UpdateTrainerRoleUseCase } from '@application/useCases/updateTrainerRole';

export class TrainerController {
  constructor(
    private listTrainersUseCase: ListTrainersUseCase,
    private createTrainerUseCase: CreateTrainerUseCase,
    private getTrainerByEmailUseCase: GetTrainerByEmailUseCase,
    private updateTrainerUseCase: UpdateTrainerUseCase,
    private deleteTrainerUseCase: DeleteTrainerUseCase,
    private authenticateTrainerUseCase: AuthenticateTrainerUseCase,
    private updateTrainerRoleUseCase: UpdateTrainerRoleUseCase,
  ) {}
  async create(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> {
    try {
      const { name, email, city, password } = req.body;
      const trainer = await this.createTrainerUseCase.execute({
        name,
        email,
        city,
        password,
      });

      return res.status(201).json({
        message: 'Trainer cadastrado com sucesso!',
        data: {
          id: trainer.id,
          name: trainer.name,
          email: trainer.email,
          city: trainer.city,
          role: trainer.role,
          createdAt: trainer.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async update(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> {
    try {
      const { email } = req.params;
      const { name, city, password } = req.body;
      const trainer = await this.updateTrainerUseCase.execute(
        name,
        String(email),
        city,
        password,
      );

      return res.status(200).json({
        message: 'Treinador atualizado.',
        data: {
          id: trainer.id,
          name: trainer.name,
          email: trainer.email,
          city: trainer.city,
          role: trainer.role,
          updatedAt: trainer.updatedAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async updateRole(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> {
    try {
      const { id } = req.params;
      const { role } = req.body;
      const strId = String(id);
      const trainer = await this.updateTrainerRoleUseCase.execute(strId, role);

      return res.status(200).json({
        message: 'Treinador teve papel atualizado.',
        data: {
          id: trainer.id,
          name: trainer.name,
          role: trainer.role,
          updatedAt: trainer.updatedAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> {
    try {
      const { email } = req.params;
      const trainer = await this.deleteTrainerUseCase.execute(String(email));
      return res.status(200).json({
        message: 'Treinador deletado.',
        data: {
          id: trainer.id,
          name: trainer.name,
          email: trainer.email,
          city: trainer.city,
          role: trainer.role,
          updatedAt: trainer.updatedAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async list(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> {
    try {
      const name = req.query.name as string;
      let trainers;
      if (name) {
        trainers = await this.listTrainersUseCase.execute(name);
      } else {
        trainers = await this.listTrainersUseCase.execute();
      }

      const formattedTrainers = trainers.map((trainer) => ({
        id: trainer.id,
        name: trainer.name,
        email: trainer.email,
        city: trainer.city,
        role: trainer.role,
      }));

      return res.status(200).json({ data: formattedTrainers });
    } catch (error) {
      next(error);
    }
  }

  async getByEmail(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> {
    try {
      const { email } = req.params;
      const trainer = await this.getTrainerByEmailUseCase.execute(
        String(email),
      );
      return res.status(200).json(trainer);
    } catch (error) {
      next(error);
    }
  }

  async authenticate(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> {
    try {
      const { email, password } = req.body;

      const result = await this.authenticateTrainerUseCase.execute({
        email,
        password,
      });

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
