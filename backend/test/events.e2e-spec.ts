import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { EventCategory, Role } from '@prisma/client';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { createE2eApp } from './setup-e2e.js';

describe('Events (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwtService: JwtService;
  let adminToken: string;
  let userToken: string;

  const codePrefix = 'E2E-EVT-';

  beforeAll(async () => {
    app = await createE2eApp();
    prisma = app.get(PrismaService);
    jwtService = app.get(JwtService);

    adminToken = await jwtService.signAsync({
      sub: 'e2e-admin-id',
      role: Role.ADMIN,
    });
    userToken = await jwtService.signAsync({
      sub: 'e2e-user-id',
      role: Role.USER,
    });
  }, 15000);

  beforeEach(async () => {
    await prisma.event.deleteMany({
      where: { eventCode: { startsWith: codePrefix } },
    });
  }, 15000);

  afterAll(async () => {
    await prisma.event.deleteMany({
      where: { eventCode: { startsWith: codePrefix } },
    });
    await app.close();
  }, 15000);

  const validEventPayload = {
    eventCode: `${codePrefix}01`,
    name: 'E2E Rock Concert',
    venue: 'Mumbai Arena',
    category: EventCategory.CONCERT,
    startTime: '2027-08-15T18:00:00.000Z',
    ticketPrice: 120,
    seatsAvailable: 200,
  };

  it('POST /api/events with ADMIN JWT returns 201', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload)
      .expect(201);

    expect(res.body).toMatchObject({
      eventCode: validEventPayload.eventCode,
      name: validEventPayload.name,
      venue: validEventPayload.venue,
      category: EventCategory.CONCERT,
      seatsAvailable: 200,
    });
  });

  it('POST /api/events returns 401 without token and 403 with USER JWT', async () => {
    await request(app.getHttpServer())
      .post('/api/events')
      .send(validEventPayload)
      .expect(401);

    await request(app.getHttpServer())
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(validEventPayload)
      .expect(403);
  });

  it('POST /api/events with duplicate eventCode returns 409', async () => {
    await request(app.getHttpServer())
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload)
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload)
      .expect(409);
  });

  it('GET /api/events/search returns filtered results', async () => {
    await request(app.getHttpServer())
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEventPayload)
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: `${codePrefix}02`,
        name: 'E2E Tech Summit',
        venue: 'Delhi Hall',
        category: EventCategory.CONFERENCE,
        startTime: '2027-09-20T09:00:00.000Z',
        ticketPrice: 450,
        seatsAvailable: 100,
      })
      .expect(201);

    const res = await request(app.getHttpServer())
      .get('/api/events/search')
      .query({
        name: 'Rock',
        category: EventCategory.CONCERT,
        minPrice: 100,
        maxPrice: 200,
      })
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].eventCode).toBe(`${codePrefix}01`);
  });
});
