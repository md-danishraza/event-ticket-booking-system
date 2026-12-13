import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { BookingStatus, EventCategory, Prisma, Role } from '@prisma/client';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { createE2eApp } from './setup-e2e.js';

describe('Bookings (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwtService: JwtService;

  let user1Id: string;
  let user2Id: string;
  let user1Token: string;
  let user2Token: string;

  const user1Email = 'e2e-booking-user1@example.com';
  const user2Email = 'e2e-booking-user2@example.com';
  const codePrefix = 'E2E-BK-';

  async function cleanupBookingsAndEvents(): Promise<void> {
    await prisma.booking.deleteMany({
      where: {
        OR: [
          { user: { email: { in: [user1Email, user2Email] } } },
          { event: { eventCode: { startsWith: codePrefix } } },
        ],
      },
    });
    await prisma.event.deleteMany({
      where: { eventCode: { startsWith: codePrefix } },
    });
  }

  beforeAll(async () => {
    app = await createE2eApp();
    prisma = app.get(PrismaService);
    jwtService = app.get(JwtService);

    await cleanupBookingsAndEvents();
    await prisma.user.deleteMany({
      where: { email: { in: [user1Email, user2Email] } },
    });

    const user1 = await prisma.user.create({
      data: {
        email: user1Email,
        passwordHash: 'e2e-hash-1',
        role: Role.USER,
      },
    });
    const user2 = await prisma.user.create({
      data: {
        email: user2Email,
        passwordHash: 'e2e-hash-2',
        role: Role.USER,
      },
    });

    user1Id = user1.id;
    user2Id = user2.id;
    user1Token = await jwtService.signAsync({ sub: user1Id, role: Role.USER });
    user2Token = await jwtService.signAsync({ sub: user2Id, role: Role.USER });
  }, 20000);

  beforeEach(async () => {
    await cleanupBookingsAndEvents();
  }, 20000);

  afterAll(async () => {
    await cleanupBookingsAndEvents();
    await prisma.user.deleteMany({
      where: { email: { in: [user1Email, user2Email] } },
    });
    await app.close();
  }, 20000);

  it('book -> get my bookings -> cancel -> restores seats', async () => {
    const event = await prisma.event.create({
      data: {
        eventCode: `${codePrefix}01`,
        name: 'E2E Booking Concert',
        venue: 'City Hall',
        category: EventCategory.CONCERT,
        startTime: new Date('2027-08-20T18:00:00.000Z'),
        ticketPrice: new Prisma.Decimal(49.99),
        seatsAvailable: 10,
      },
    });

    const bookRes = await request(app.getHttpServer())
      .post('/api/bookings')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ eventId: event.id, tickets: 3 })
      .expect(201);

    expect(bookRes.body).toMatchObject({
      userId: user1Id,
      eventId: event.id,
      tickets: 3,
      totalPrice: 149.97,
      status: BookingStatus.CONFIRMED,
    });

    const afterBookEvent = await request(app.getHttpServer())
      .get(`/api/events/${event.id}`)
      .expect(200);
    expect(afterBookEvent.body.seatsAvailable).toBe(7);

    const user1Bookings = await request(app.getHttpServer())
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user1Token}`)
      .expect(200);
    expect(user1Bookings.body).toHaveLength(1);
    expect(user1Bookings.body[0].id).toBe(bookRes.body.id);

    const user2Bookings = await request(app.getHttpServer())
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user2Token}`)
      .expect(200);
    expect(user2Bookings.body).toHaveLength(0);

    const cancelRes = await request(app.getHttpServer())
      .patch(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`)
      .expect(200);
    expect(cancelRes.body.status).toBe(BookingStatus.CANCELLED);

    const afterCancelEvent = await request(app.getHttpServer())
      .get(`/api/events/${event.id}`)
      .expect(200);
    expect(afterCancelEvent.body.seatsAvailable).toBe(10);
  }, 20000);

  it('returns 401 when unauthenticated and 403 when non-owner tries to cancel', async () => {
    const event = await prisma.event.create({
      data: {
        eventCode: `${codePrefix}02`,
        name: 'E2E Ownership Event',
        venue: 'Main Stage',
        category: EventCategory.THEATER,
        startTime: new Date('2027-09-10T18:00:00.000Z'),
        ticketPrice: new Prisma.Decimal(30),
        seatsAvailable: 5,
      },
    });

    await request(app.getHttpServer())
      .post('/api/bookings')
      .send({ eventId: event.id, tickets: 1 })
      .expect(401);

    await request(app.getHttpServer()).get('/api/bookings/me').expect(401);

    const bookRes = await request(app.getHttpServer())
      .post('/api/bookings')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ eventId: event.id, tickets: 2 })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${user2Token}`)
      .expect(403);

    const afterAttempt = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });
    expect(afterAttempt.seatsAvailable).toBe(3);
  }, 20000);

  it('rejects overbooking (409), past events (400), and double cancellation (409) without corrupting seats', async () => {
    const upcomingEvent = await prisma.event.create({
      data: {
        eventCode: `${codePrefix}03`,
        name: 'E2E Edge Cases',
        venue: 'Auditorium',
        category: EventCategory.WORKSHOP,
        startTime: new Date('2027-10-01T10:00:00.000Z'),
        ticketPrice: new Prisma.Decimal(25),
        seatsAvailable: 3,
      },
    });

    await request(app.getHttpServer())
      .post('/api/bookings')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ eventId: upcomingEvent.id, tickets: 4 })
      .expect(409);

    const afterOverbook = await prisma.event.findUniqueOrThrow({
      where: { id: upcomingEvent.id },
    });
    expect(afterOverbook.seatsAvailable).toBe(3);

    const pastEvent = await prisma.event.create({
      data: {
        eventCode: `${codePrefix}04`,
        name: 'E2E Past Event',
        venue: 'Old Hall',
        category: EventCategory.OTHER,
        startTime: new Date('2020-01-01T10:00:00.000Z'),
        ticketPrice: new Prisma.Decimal(20),
        seatsAvailable: 10,
      },
    });

    await request(app.getHttpServer())
      .post('/api/bookings')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ eventId: pastEvent.id, tickets: 1 })
      .expect(400);

    const bookRes = await request(app.getHttpServer())
      .post('/api/bookings')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ eventId: upcomingEvent.id, tickets: 2 })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`)
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`)
      .expect(409);

    const afterDoubleCancel = await prisma.event.findUniqueOrThrow({
      where: { id: upcomingEvent.id },
    });
    expect(afterDoubleCancel.seatsAvailable).toBe(3);
  }, 20000);

  it('prevents concurrent overbooking atomically when two requests compete for the last seats', async () => {
    const event = await prisma.event.create({
      data: {
        eventCode: `${codePrefix}05`,
        name: 'E2E Concurrency Event',
        venue: 'Stadium',
        category: EventCategory.SPORTS,
        startTime: new Date('2027-11-15T15:00:00.000Z'),
        ticketPrice: new Prisma.Decimal(75),
        seatsAvailable: 3,
      },
    });

    const [res1, res2] = await Promise.all([
      request(app.getHttpServer())
        .post('/api/bookings')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ eventId: event.id, tickets: 2 }),
      request(app.getHttpServer())
        .post('/api/bookings')
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ eventId: event.id, tickets: 2 }),
    ]);

    const statuses = [res1.status, res2.status].sort((a, b) => a - b);
    expect(statuses).toEqual([201, 409]);

    const finalEvent = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });
    expect(finalEvent.seatsAvailable).toBe(1);

    const confirmedBookings = await prisma.booking.findMany({
      where: { eventId: event.id, status: BookingStatus.CONFIRMED },
    });
    expect(confirmedBookings).toHaveLength(1);
    expect(confirmedBookings[0].tickets).toBe(2);
  }, 20000);
});
