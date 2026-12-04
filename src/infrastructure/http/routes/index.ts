import { Router } from 'express';
import { pokemonRoutes } from './pokemon.routes';
import { trainerRoutes } from './trainer.routes';
import { authRoutes } from './auth-routes';

const routes = Router();

routes.use('/', pokemonRoutes);
routes.use('/trainers', trainerRoutes);
routes.use('/auth', authRoutes);

export { routes };
