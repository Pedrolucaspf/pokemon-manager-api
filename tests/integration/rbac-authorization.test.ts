import request from 'supertest';
import { app } from '@main/server';
import { prisma } from '@infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/reset-db';
import { hash } from 'bcryptjs';

describe('Controle de Acesso Baseado em Papéis - RBAC (Integration)', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  it('deve bloquear usuário USER (403) e liberar usuário ADMIN (200) em rotas restritas', async () => {
    const passwordHash = await hash('senhaSegura123', 8);

    // 1. Cria usuário comum e usuário administrador diretamente no banco de testes
    await prisma.trainer.createMany({
      data: [
        {
          name: 'Comum',
          email: 'user@poke.com',
          city: 'town',
          password: passwordHash,
          role: 'USER',
        },
        {
          name: 'Admin',
          email: 'admin@poke.com',
          city: 'place',
          password: passwordHash,
          role: 'ADMIN',
        },
      ],
    });

    // 2. Autentica ambos
    const userLogin = await request(app)
      .post('/api/v1/trainers/authenticate')
      .send({ email: 'user@poke.com', password: 'senhaSegura123' });

    const adminLogin = await request(app)
      .post('/api/v1/trainers/authenticate')
      .send({ email: 'admin@poke.com', password: 'senhaSegura123' });

    // 3. Tenta acessar rota administrativa com token USER -> 403 Forbidden
    const forbiddenRes = await request(app)
      .get('/api/v1/trainers')
      .set('Authorization', `Bearer ${userLogin.body.token}`);

    expect(forbiddenRes.status).toBe(403);

    // 4. Acessa a mesma rota com token ADMIN -> 200 OK
    const allowedRes = await request(app)
      .get('/api/v1/trainers')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);

    expect(allowedRes.status).toBe(200);
    expect(Array.isArray(allowedRes.body.data)).toBe(true);
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});
