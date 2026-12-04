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

    const login = await request(app).post('/api/v1/trainers/authenticate').send({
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
    // 1. Intercepta a URL exata (sem barra no final) e retorna o formato bruto da PokéAPI
    nock(env.POKEAPI_BASE_URL)
      .get('/noivern')
      .reply(200, {
        sprites: {
          other: {
            'official-artwork': {
              front_default: 'https://githubusercontent.com',
            },
          },
        },
        base_experience: 187,
        height: 15,
        weight: 850,
      });

    // 2. Envia o parâmetro na query string (?search=noivern)
    const response = await request(app)
      .get('/api/v1/pokedex')
      .query({ search: 'noivern' })
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    // 3. Verifica diretamente em response.body (onde o controller devolve o objeto)
    expect(response.body).toMatchObject({
      spriteUrl: 'https://githubusercontent.com',
      base_experience: 187,
      height: 15,
      weight: 850,
    });
  });

  it('deve retornar 404 Not Found quando a PokeAPI indicar Pokemon inexistente ({ erro: true })', async () => {
    nock(env.POKEAPI_BASE_URL).get('/supermario').reply(200, { erro: true });

    const response = await request(app)
      .get('/api/v1/pokedex')
      .query({ search: 'supermario' })
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(404);
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});
