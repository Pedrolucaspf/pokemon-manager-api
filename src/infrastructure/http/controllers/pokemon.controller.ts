import { Request, Response } from 'express';
import { SearchPokeApiUseCase } from '@application/useCases/searchPokeApi';

export class PokemonController {
  constructor(private searchPokeApiUseCase: SearchPokeApiUseCase) {}
  async searchApi(req: Request, res: Response): Promise<Response> {
    const search = req.query.search as string;
    const pokemon = await this.searchPokeApiUseCase.execute(search);
    return res.status(200).json(pokemon);
  }
}
