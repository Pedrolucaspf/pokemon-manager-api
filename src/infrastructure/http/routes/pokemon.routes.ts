import { Router } from 'express';
import { validateRequest } from '../middlewares/validate-request';
import { listPokemonsSchema } from '../schemas/pokemon-schemas';
import { makePokemonController } from '@main/factories/makePokemonController.factory';
import { ensureAuthenticated } from '../middlewares/authenticatedHandler';

const pokemonRoutes = Router();
const pokemonController = makePokemonController();

pokemonRoutes.get(
  '/pokedex',
  ensureAuthenticated,
  validateRequest({ query: listPokemonsSchema }),
  (req, res) => {
    /*
    #swagger.tags = ['Pokedex']
    #swagger.summary = 'Busca pokemon na API externa'
    #swagger.description = 'Endpoint para buscar pokemon na API externa pelo nome.'

    #swagger.parameters['parseAsync(req'] = { in: 'query', implicit: true, schema: { type: 'string' }, ignore: true }

    #swagger.parameters['search'] = {
      in: 'query',
      description: 'Busca os pokemons pelo nome (opcional)',
      required: true,
      type: 'string'
    }

    #swagger.responses[200] = {
      description: 'Pokemon retornado com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              data: {
                type: 'array',
                items: { $ref: '#/components/schemas/Pokemon' }
              }
            }
          }
        }
      }
    }
  */
    return pokemonController.searchApi(req, res);
  },
);

export { pokemonRoutes };
