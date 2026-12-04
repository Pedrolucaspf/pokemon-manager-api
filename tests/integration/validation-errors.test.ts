import request from 'supertest';
import { app } from '@main/server';

describe('Validação de Schemas de Entrada - Zod (Integration)', () => {
  it('deve retornar 400 Bad Request ao tentar cadastrar usuário com e-mail inválido e senha curta', async () => {
    const response = await request(app).post('/api/v1/trainers').send({
      name: 'A',
      email: 'email-invalido',
      password: '123',
      city: 'E',
    });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('message');
  });
});
