import { Capture } from '@domain/entities/capture';

export interface ICaptureRepository {
  create(capture: Capture): Promise<void>;
  listByTrainerId(trainerId: string): Promise<Capture[]>;
  findAll(): Promise<Capture[]>;
  countPokemonsByTrainer(trainerId: string): Promise<number>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Capture | null>;
}
