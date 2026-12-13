import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { createE2eApp } from './setup-e2e.js';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const testEmail = 'e2e-auth-user@example.com';

  beforeAll(async () => {
    app = await createE2eApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany({ where: { email: testEmail } });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: testEmail } });
    await app.close();
  });

  it('POST /api/auth/register -> 201, duplicate -> 409, login -> 200 + accessToken', async () => {
    const credentials = { email: testEmail, password: 'Password123!' };

    const registerRes = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send(credentials)
      .expect(201);

    expect(registerRes.body).toMatchObject({
      email: testEmail,
      role: 'USER',
    });
    expect(registerRes.body.passwordHash).toBeUndefined();

    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send(credentials)
      .expect(409);

    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send(credentials)
      .expect(200);

    expect(typeof loginRes.body.accessToken).toBe('string');
  });

  it('POST /api/auth/register rejects invalid payload or extra fields with 400', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email: 'not-an-email', password: 'short', role: 'ADMIN' })
      .expect(400);
  });
});
