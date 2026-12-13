import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { EventCategory, PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DIRECT_URL or DATABASE_URL must be set to run seed.');
}

const adapter = new PrismaPg(
  { connectionString },
  { schema: 'event-booking' },
);
const prisma = new PrismaClient({ adapter });

const SEED_EVENTS = [
  {
    eventCode: 'PULSE-CON-01',
    name: 'Neon Horizons Live',
    venue: 'CyberDome Arena, Bengaluru',
    category: EventCategory.CONCERT,
    startTime: new Date('2027-03-18T19:30:00.000Z'),
    ticketPrice: 79.99,
    seatsAvailable: 180,
  },
  {
    eventCode: 'PULSE-CNF-02',
    name: 'TypeScript & NestJS Summit 2027',
    venue: 'Tech Hub Convention Center, Hyderabad',
    category: EventCategory.CONFERENCE,
    startTime: new Date('2027-04-12T09:00:00.000Z'),
    ticketPrice: 149.0,
    seatsAvailable: 250,
  },
  {
    eventCode: 'PULSE-WRK-03',
    name: 'Hands-On TDD & Clean Architecture',
    venue: 'Foundry Studio, Pune',
    category: EventCategory.WORKSHOP,
    startTime: new Date('2027-05-05T10:00:00.000Z'),
    ticketPrice: 45.0,
    seatsAvailable: 25,
  },
  {
    eventCode: 'PULSE-SPT-04',
    name: 'Midnight Drone Racing Finals',
    venue: 'Skyline Circuit, Mumbai',
    category: EventCategory.SPORTS,
    startTime: new Date('2027-06-21T20:00:00.000Z'),
    ticketPrice: 59.5,
    seatsAvailable: 120,
  },
  {
    eventCode: 'PULSE-THT-05',
    name: 'Electric Dreams: Stage Odyssey',
    venue: 'Grand Lyric Theater, New Delhi',
    category: EventCategory.THEATER,
    startTime: new Date('2027-07-14T18:30:00.000Z'),
    ticketPrice: 89.0,
    seatsAvailable: 65,
  },
  {
    eventCode: 'PULSE-OTH-06',
    name: 'Indie Synth & Visual Art Expo',
    venue: 'Warehouse 9, Goa',
    category: EventCategory.OTHER,
    startTime: new Date('2027-08-08T16:00:00.000Z'),
    ticketPrice: 29.0,
    seatsAvailable: 0,
  },
  {
    eventCode: 'PULSE-PST-07',
    name: 'Cloud Native Meetup 2024',
    venue: 'Old Town Hall, Chennai',
    category: EventCategory.CONFERENCE,
    startTime: new Date('2024-11-15T10:00:00.000Z'),
    ticketPrice: 20.0,
    seatsAvailable: 40,
  },
];

async function main(): Promise<void> {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@pulsetix.dev';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'Admin1234!';
  const demoEmail = process.env.SEED_USER_EMAIL ?? 'demo@pulsetix.dev';
  const demoPassword = process.env.SEED_USER_PASSWORD ?? 'Demo1234!';

  const [adminHash, demoHash] = await Promise.all([
    bcrypt.hash(adminPassword, 10),
    bcrypt.hash(demoPassword, 10),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: Role.ADMIN, passwordHash: adminHash },
    create: {
      email: adminEmail,
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: demoEmail },
    update: { role: Role.USER, passwordHash: demoHash },
    create: {
      email: demoEmail,
      passwordHash: demoHash,
      role: Role.USER,
    },
  });

  for (const event of SEED_EVENTS) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {
        name: event.name,
        venue: event.venue,
        category: event.category,
        startTime: event.startTime,
        ticketPrice: event.ticketPrice,
        seatsAvailable: event.seatsAvailable,
      },
      create: event,
    });
  }

  console.log(
    `Seeded admin (${admin.email}), demo user (${demoUser.email}), and ${SEED_EVENTS.length} events.`,
  );
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
