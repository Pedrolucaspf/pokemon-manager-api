import { PokemonController } from '@infrastructure/http/controllers/pokemon.controller';
import { SearchPokeApiUseCase } from '@application/useCases/searchPokeApi';
import { PokeApiAxiosGateway } from '@infrastructure/gateways/pokeapi-axios-gateway';

// Repositório compartilhado (Singleton em memória durante o runtime)
const pokeAxiosGateway = new PokeApiAxiosGateway();

export function makePokemonController(): PokemonController {
  const searchPokeApiUseCase = new SearchPokeApiUseCase(pokeAxiosGateway);

  return new PokemonController(searchPokeApiUseCase);
}
