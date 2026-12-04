import { Router } from 'express';
import { makeTrainerController } from '@main/factories/makeTrainerController.factory';
import { makeCaptureController } from '@main/factories/makeCaptureController.factory';
import { validateRequest } from '../middlewares/validate-request';
import { ensureAuthenticated } from '../middlewares/authenticatedHandler';
import { roleHandler } from '../middlewares/roleHandler';
import {
  createTrainerSchema,
  updateTrainerBodySchema,
  updateTrainerParamsSchema,
  getTrainerByEmailSchema,
  listTrainersSchema,
  authenticateSchema,
  updateTrainerRoleParamsSchema,
  updateTrainerRoleBodySchema,
} from '../schemas/trainer-schemas';

import {
  createCaptureBodySchema,
  listCapturesSchema,
  releasePokemonParamsSchema,
} from '../schemas/capture-schemas';

const trainerRoutes = Router();
const trainerController = makeTrainerController();
const captureController = makeCaptureController();

trainerRoutes.get(
  '/',
  ensureAuthenticated,
  roleHandler(['ADMIN']),
  validateRequest({ query: listTrainersSchema }),
  (req, res, next) => {
    /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Lista todos os treinadores'
    #swagger.description = 'Endpoint para listar treinadores cadastrados.'

    #swagger.parameters['name'] = {
      in: 'query',
      description: 'Busca os treinadores pelo nome (opcional)',
      required: false,
      type: 'string'
    }
    #swagger.security = [{
        "bearerAuth": []
      }]
    #swagger.parameters['parseAsync(req'] = { in: 'query', implicit: true, schema: { type: 'string' }, ignore: true }

    #swagger.responses[200] = {
      description: 'Lista de treinadores retornada com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              data: {
                type: 'array',
                items: { $ref: '#/components/schemas/Trainer' }
              }
            }
          }
        }
      }
    }
  */
    return trainerController.list(req, res, next);
  },
);

trainerRoutes.get(
  '/:email',
  ensureAuthenticated,
  roleHandler(['ADMIN']),
  validateRequest({ params: getTrainerByEmailSchema }),
  (req, res, next) => {
    /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Busca treinador por email'
    #swagger.description = 'Endpoint para buscar treinador cadastrado a partir de seu email.'
    #swagger.security = [{
        "bearerAuth": []
      }]
    #swagger.parameters['parseAsync(req'] = { in: 'query', implicit: true, schema: { type: 'string' }, ignore: true }
    #swagger.responses[200] = {
      description: 'Treinador retornado com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              data: { $ref: '#/components/schemas/Trainer' }
            }
          }
        }
      }
    }
  */
    return trainerController.getByEmail(req, res, next);
  },
);

trainerRoutes.post(
  '/',
  validateRequest({ body: createTrainerSchema }),
  (req, res, next) => {
    /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Registra um novo treinador'
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/CreateTrainerDto' }
        }
      }
    }
    #swagger.parameters['parseAsync(req'] = { in: 'query', implicit: true, schema: { type: 'string' }, ignore: true }
    #swagger.responses[201] = {
      description: 'Treinador criado com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Treinador criado com sucesso!' },
              data: { $ref: '#/components/schemas/Trainer' }
            }
          }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'Regra de negócio violada (ex: Dados faltando).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErrorResponse' }
        }
      }
    }
  */
    return trainerController.create(req, res, next);
  },
);

trainerRoutes.put(
  '/:email',
  validateRequest({
    params: updateTrainerParamsSchema,
    body: updateTrainerBodySchema,
  }),
  (req, res, next) => {
    /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Atualiza treinador'
    #swagger.description = 'Endpoint para atualizar treinador cadastrado anteriormente a partir do seu email.'
    #swagger.parameters['parseAsync(req'] = { in: 'query', implicit: true, schema: { type: 'string' }, ignore: true }
    #swagger.responses[200] = {
      description: 'Treinador atualizado com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              data: { $ref: '#/components/schemas/Trainer' }
            }
          }
        }
      }
    }
  */
    return trainerController.update(req, res, next);
  },
);

trainerRoutes.patch(
  '/:id/role',
  ensureAuthenticated,
  roleHandler(['ADMIN']),
  validateRequest({
    params: updateTrainerRoleParamsSchema,
    body: updateTrainerRoleBodySchema,
  }),
  (req, res, next) => {
    /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Atualiza treinador'
    #swagger.description = 'Endpoint para atualizar ROLE de treinador cadastrado.'
    #swagger.security = [{
        "bearerAuth": []
      }]
    #swagger.parameters['parseAsync(req'] = { in: 'query', implicit: true, schema: { type: 'string' }, ignore: true }
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/CreateTrainerDto' }
        }
      }
    }
    #swagger.responses[200] = {
      description: 'Treinador atualizado com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              data: { $ref: '#/components/schemas/Trainer' }
            }
          }
        }
      }
    }
  */
    return trainerController.updateRole(req, res, next);
  },
);

trainerRoutes.delete(
  '/:email',
  ensureAuthenticated,
  roleHandler(['ADMIN']),
  validateRequest({ params: getTrainerByEmailSchema }),
  (req, res, next) => {
    /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Deleta treinador'
    #swagger.description = 'Endpoint para deletar registro de treinador da base de dados.'
    #swagger.security = [{
        "bearerAuth": []
      }]
    #swagger.parameters['parseAsync(req'] = { in: 'query', implicit: true, schema: { type: 'string' }, ignore: true }
    #swagger.responses[200] = {
      description: 'Treinador deletado com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              data: { $ref: '#/components/schemas/Trainer' }
            }
          }
        }
      }
    }
  */
    return trainerController.delete(req, res, next);
  },
);

trainerRoutes.post(
  '/me/catch',
  ensureAuthenticated,
  validateRequest({
    body: createCaptureBodySchema,
  }),
  (req, res, next) => {
    /*
    #swagger.tags = ['Captures']
    #swagger.summary = 'Registra uma nova captura'
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/CreateCaptureDto' }
        }
      }
    }
    #swagger.security = [{
        "bearerAuth": []
      }]
    #swagger.parameters['parseAsync(req'] = { in: 'query', implicit: true, schema: { type: 'string' }, ignore: true }
    #swagger.responses[201] = {
      description: 'Captura registrada com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: { type: 'string', example: 'Captura registrada com sucesso!' },
              data: { $ref: '#/components/schemas/Capture' }
            }
          }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'Regra de negócio violada (ex: Dados faltando).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErrorResponse' }
        }
      }
    }
  */
    return captureController.create(req, res, next);
  },
);

trainerRoutes.get(
  '/:trainerId/team',
  validateRequest({ query: listCapturesSchema }),
  (req, res) => {
    /*
    #swagger.tags = ['Captures']
    #swagger.summary = 'Lista capturas'
    #swagger.description = 'Endpoint para listar capturas cadastradas por treinador.'

    #swagger.parameters['parseAsync(req'] = { in: 'query', implicit: true, schema: { type: 'string' }, ignore: true }

    #swagger.responses[200] = {
      description: 'Lista de capturas retornada com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              data: {
                type: 'array',
                items: { $ref: '#/components/schemas/Capture' }
              }
            }
          }
        }
      }
    }
  */
    return captureController.list(req, res);
  },
);

trainerRoutes.post(
  '/authenticate',
  validateRequest({ body: authenticateSchema }),
  (req, res, next) => {
    /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Autentica um treinador'
    #swagger.description = 'Valida as credenciais (e-mail e senha) e retorna o perfil do usuário acompanhado do Token JWT para acesso a rotas protegidas.'

    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/AuthenticateTrainerDto' }
        }
      }
    }

    #swagger.responses[200] = {
        description: 'Autenticação realizada com sucesso.',
        schema: {
          user: {
            id: 'uuid-do-usuario',
            name: 'Ash Ketchum',
            email: 'ash@pokemanager.com',
            role: 'USER'
          },
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
        }
      }

      #swagger.responses[400] = {
        description: 'Erro de Validação da Borda (Zod).',
        schema: {
          status: 'error',
          message: 'Dados de entrada inválidos',
          details: [{ field: 'email', message: 'E-mail em formato inválido' }]
        }
      }

      #swagger.responses[401] = {
        description: 'Credenciais inválidas (E-mail ou senha incorretos).',
        schema: {
          status: 'error',
          message: 'Credenciais inválidas'
        }
      }
    */
    return trainerController.authenticate(req, res, next);
  },
);

trainerRoutes.delete(
  '/me/team/:captureId',
  ensureAuthenticated,
  validateRequest({
    params: releasePokemonParamsSchema,
  }),
  (req, res, next) => {
    /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Atualiza treinador'
    #swagger.description = 'Endpoint para atualizar ROLE de treinador cadastrado.'
    #swagger.security = [{
        "bearerAuth": []
      }]
    #swagger.parameters['parseAsync(req'] = { in: 'query', implicit: true, schema: { type: 'string' }, ignore: true }
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/CreateTrainerDto' }
        }
      }
    }
    #swagger.responses[200] = {
      description: 'Treinador atualizado com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              data: { $ref: '#/components/schemas/Trainer' }
            }
          }
        }
      }
    }
  */
    return captureController.release(req, res, next);
  },
);

export { trainerRoutes };
