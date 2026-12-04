import { Router } from 'express';
import { ensureAuthenticated } from '../middlewares/authenticatedHandler';
import { makeAuthAdvancedController } from '@main/factories/makeAuthAdvancedController';

const authRoutes = Router();
const controller = makeAuthAdvancedController();

// GET /auth/me
authRoutes.get('/me', ensureAuthenticated, (req, res, next) => {
  /*
    #swagger.tags = ['Autenticação']
    #swagger.summary = 'Retorna o perfil do usuário logado'
    #swagger.security = [{ "bearerAuth": [] }]
    #swagger.responses[200] = { description: 'Perfil recuperado com sucesso' }
    #swagger.responses[401] = { description: 'Não autenticado' }
  */
  return controller.me(req, res, next);
});

// POST /auth/refresh-token
authRoutes.post('/refresh-token', (req, res, next) => {
  /*
    #swagger.tags = ['Autenticação']
    #swagger.summary = 'Renova o Access Token JWT utilizando o Refresh Token'
    #swagger.parameters['body'] = {
      in: 'body',
      required: true,
      schema: { refreshToken: 'uuid-do-refresh-token' }
    }
    #swagger.responses[200] = { description: 'Tokens renovados com sucesso' }
    #swagger.responses[401] = { description: 'Refresh token inválido ou expirado' }
  */
  return controller.refreshToken(req, res, next);
});

// POST /auth/logout
authRoutes.post('/logout', ensureAuthenticated, (req, res, next) => {
  /*
    #swagger.tags = ['Autenticação']
    #swagger.summary = 'Encerra a sessão e revoga o Access Token atual'
    #swagger.security = [{ "bearerAuth": [] }]
    #swagger.responses[200] = { description: 'Sessão encerrada com sucesso' }
  */
  return controller.logout(req, res, next);
});

export { authRoutes };
