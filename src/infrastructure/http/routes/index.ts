import { Router } from 'express';
import { pokemonRoutes } from './pokemon.routes';
import { trainerRoutes } from './trainer.routes';

const routes = Router();

routes.use('/api/v1/', pokemonRoutes);
routes.use('/api/v1/trainers', trainerRoutes);

export { routes };
