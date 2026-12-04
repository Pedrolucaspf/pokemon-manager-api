import request from 'supertest';
import { app } from '@main/server';
import { prisma } from '@infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/reset-db';

describe('Fluxo de Autenticação e Segurança de Borda (Integration)', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  it('deve cadastrar, autenticar, acessar /me e invalidar o token após logout (201 -> 200 -> 200 -> 401)', async () => {
    // 1. Cadastro de Treinador (POST /trainers)
    const registerResponse = await request(app).post('/api/v1/trainers').send({
      name: 'Cynthia Champion',
      email: 'cynthia@sinnoh.com',
      city: 'sinnoh',
      password: 'garchompStrongPassword123',
    });

    expect(registerResponse.status).toBe(201);
    expect(registerResponse.body.data).toHaveProperty('id');
    expect(registerResponse.body.data).not.toHaveProperty('password');

    // 2. Autenticação (POST /trainers/authenticate)
    const loginResponse = await request(app).post('/api/v1/trainers/authenticate').send({
      email: 'cynthia@sinnoh.com',
      password: 'garchompStrongPassword123',
    });

    expect(loginResponse.status).toBe(200);
    const { token } = loginResponse.body;
    expect(token).toBeDefined();

    // 3. Acesso a Rota Protegida (GET /auth/me)
    const meResponse = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.data.email).toBe('cynthia@sinnoh.com');

    // 4. Logout e Inclusão na Blacklist (POST /auth/logout)
    const logoutResponse = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${token}`);

    expect(logoutResponse.status).toBe(200);

    // 5. Tentativa de Reuso do Token Revogado (Deve falhar com 401)
    const blockedResponse = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(blockedResponse.status).toBe(401);
  });

  it('deve sanitizar tags maliciosas (XSS) no payload de cadastro antes de salvar no banco', async () => {
    const response = await request(app).post('/api/v1/trainers').send({
      name: '<script>alert("xss")</script>Red Trainer',
      email: 'red@kanto.com',
      city: 'coolPlace',
      password: 'charizardFire123',
    });

    expect(response.status).toBe(201);
    expect(response.body.data.name).toBe('Red Trainer');
  });

  it('deve bloquear com HTTP 429 após exceder o limite de tentativas no login', async () => {
    // Dispara 5 tentativas falhas consecutivas (limite configurado no authRateLimiter)
    for (let i = 0; i < 5; i++) {
      await request(app)
        .post('/api/v1/trainers/authenticate')
        .send({ email: 'ataque@hacker.com', password: 'errada' });
    }

    // A 6ª tentativa deve ser barrra pela camada de borda antes de tocar no banco
    const blockedAttempt = await request(app)
      .post('/api/v1/trainers/authenticate')
      .send({ email: 'ataque@hacker.com', password: 'errada' });

    expect(blockedAttempt.status).toBe(429);
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});
