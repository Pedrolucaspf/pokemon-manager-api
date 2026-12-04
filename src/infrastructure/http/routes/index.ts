import { Router } from 'express';
import { pokemonRoutes } from './pokemon.routes';
import { trainerRoutes } from './trainer.routes';
import { authRoutes } from './auth-routes';

const routes = Router();

routes.use('/api/v1/', pokemonRoutes);
routes.use('/api/v1/trainers', trainerRoutes);
routes.use('/api/v1/auth', authRoutes);

export { routes };
