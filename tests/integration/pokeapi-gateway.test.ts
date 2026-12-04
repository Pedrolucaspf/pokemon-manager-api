import request from 'supertest';
import nock from 'nock';
import { app } from '@main/server';
import { prisma } from '@infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/reset-db';
import { env } from '@infrastructure/config/env';

describe('Uso da PokéAPI - Teste Hermético com Nock (Integration)', () => {
  let authToken: string;

  beforeEach(async () => {
    await resetDatabase();
    nock.cleanAll();

    // Cria e autentica usuário para obter token válido
    await request(app).post('/api/v1/trainers').send({
      name: 'Brock',
      email: 'brock@pewter.com',
      city: 'pewter',
      password: 'onixPassword123',
    });

    const login = await request(app)
      .post('/api/v1/trainers/authenticate')
      .send({
        email: 'brock@pewter.com',
        password: 'onixPassword123',
      });

    authToken = login.body.token;
  });

  afterAll(async () => {
    nock.restore();
    await prisma.$disconnect();
  });

  it('deve retornar os dados de pokemon formatados (200 OK) simulando resposta do PokéAPI', async () => {
    // Intercepta a chamada HTTP externa para o PokéAPI
    nock(env.POKEAPI_BASE_URL).get('/noivern/').reply(200, {
      spriteUrl:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/715.png',
      base_experience: 187,
      height: 15,
      weight: 850,
    });

    const response = await request(app)
      .get('/api/v1/pokedex')
      .send({ pokemonName: 'noivern' })
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      spriteUrl:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/715.png',
      base_experience: 187,
      height: 15,
      weight: 850,
    });
  });

  it('deve retornar 404 Not Found quando a PokeAPI indicar Pokemon inexistente ({ erro: true })', async () => {
    nock(env.POKEAPI_BASE_URL).get('/supermario/').reply(200, { erro: true });

    const response = await request(app)
      .get('/api/v1/pokedex/')
      .send({ pokemonName: 'supermario' })
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(404);
  });
});
