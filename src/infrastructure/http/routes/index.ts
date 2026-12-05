import { Router } from 'express';
import { pokemonRoutes } from './pokemon.routes';
import { trainerRoutes } from './trainer.routes';
import { authRoutes } from './auth-routes';
import { healthRoutes } from './health-routes';

const routes = Router();

routes.use('/', pokemonRoutes);
routes.use('/trainers', trainerRoutes);
routes.use('/auth', authRoutes);
routes.use('/', healthRoutes);

export { routes };
