import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import {
  BookingStatus,
  Event,
  EventCategory,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { EventsService } from './events.service.js';

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 'event-1',
    eventCode: 'CONF-2027-01',
    name: 'NestJS Conf',
    venue: 'Bengaluru Convention Center',
    category: EventCategory.CONFERENCE,
    startTime: new Date('2027-05-10T10:00:00.000Z'),
    ticketPrice: new Prisma.Decimal(99.5),
    seatsAvailable: 100,
    createdAt: new Date('2026-12-01T00:00:00.000Z'),
    updatedAt: new Date('2026-12-01T00:00:00.000Z'),
    ...overrides,
  };
}

describe('EventsService', () => {
  let service: EventsService;
  let prisma: {
    event: {
      findUnique: jest.Mock;
      findMany: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    booking: {
      count: jest.Mock;
      deleteMany: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  beforeEach(() => {
    prisma = {
      event: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      booking: {
        count: jest.fn(),
        deleteMany: jest.fn(),
      },
      $transaction: jest.fn(async (arg) =>
        typeof arg === 'function' ? arg(prisma) : Promise.all(arg),
      ),
    };

    service = new EventsService(prisma as unknown as PrismaService);
  });

  describe('create', () => {
    it('stores event with all fields when code is unique and startTime is in the future', async () => {
      const created = makeEvent();
      prisma.event.findUnique.mockResolvedValue(null);
      prisma.event.create.mockResolvedValue(created);

      const result = await service.create({
        eventCode: 'CONF-2027-01',
        name: 'NestJS Conf',
        venue: 'Bengaluru Convention Center',
        category: EventCategory.CONFERENCE,
        startTime: '2027-05-10T10:00:00.000Z',
        ticketPrice: 99.5,
        seatsAvailable: 100,
      });

      expect(prisma.event.create).toHaveBeenCalledWith({
        data: {
          eventCode: 'CONF-2027-01',
          name: 'NestJS Conf',
          venue: 'Bengaluru Convention Center',
          category: EventCategory.CONFERENCE,
          startTime: new Date('2027-05-10T10:00:00.000Z'),
          ticketPrice: 99.5,
          seatsAvailable: 100,
        },
      });
      expect(result).toEqual(created);
    });

    it('throws ConflictException when eventCode already exists', async () => {
      prisma.event.findUnique.mockResolvedValue(makeEvent());

      await expect(
        service.create({
          eventCode: 'CONF-2027-01',
          name: 'Duplicate Event',
          venue: 'Main Hall',
          category: EventCategory.CONFERENCE,
          startTime: '2027-05-10T10:00:00.000Z',
          ticketPrice: 50,
          seatsAvailable: 20,
        }),
      ).rejects.toThrow(ConflictException);
      expect(prisma.event.create).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when startTime is in the past', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          eventCode: 'PAST-2020-01',
          name: 'Old Event',
          venue: 'Main Hall',
          category: EventCategory.CONCERT,
          startTime: '2020-01-01T10:00:00.000Z',
          ticketPrice: 25,
          seatsAvailable: 50,
        }),
      ).rejects.toThrow(BadRequestException);
      expect(prisma.event.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('returns only upcoming events (startTime > now)', async () => {
      const now = new Date('2026-12-15T10:00:00.000Z');
      const upcoming = [makeEvent()];
      prisma.event.findMany.mockResolvedValue(upcoming);

      const result = await service.findAll(now);

      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: { startTime: { gt: now } },
        orderBy: { startTime: 'asc' },
      });
      expect(result).toEqual(upcoming);
    });
  });

  describe('findOne', () => {
    it('returns the event when found', async () => {
      const event = makeEvent();
      prisma.event.findUnique.mockResolvedValue(event);

      const result = await service.findOne('event-1');

      expect(prisma.event.findUnique).toHaveBeenCalledWith({
        where: { id: 'event-1' },
      });
      expect(result).toEqual(event);
    });

    it('throws NotFoundException when event does not exist', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(service.findOne('missing-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('search', () => {
    it('filters by name (case-insensitive)', async () => {
      prisma.event.findMany.mockResolvedValue([]);

      await service.search({ name: 'Jazz' });

      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: {
          name: { contains: 'Jazz', mode: 'insensitive' },
        },
        orderBy: { startTime: 'asc' },
      });
    });

    it('filters by venue (case-insensitive)', async () => {
      prisma.event.findMany.mockResolvedValue([]);

      await service.search({ venue: 'Arena' });

      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: {
          venue: { contains: 'Arena', mode: 'insensitive' },
        },
        orderBy: { startTime: 'asc' },
      });
    });

    it('filters by category', async () => {
      prisma.event.findMany.mockResolvedValue([]);

      await service.search({ category: EventCategory.SPORTS });

      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: {
          category: EventCategory.SPORTS,
        },
        orderBy: { startTime: 'asc' },
      });
    });

    it('filters by date range (startFrom and startTo)', async () => {
      prisma.event.findMany.mockResolvedValue([]);

      await service.search({
        startFrom: '2027-01-01T00:00:00.000Z',
        startTo: '2027-01-31T23:59:59.999Z',
      });

      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: {
          startTime: {
            gte: new Date('2027-01-01T00:00:00.000Z'),
            lte: new Date('2027-01-31T23:59:59.999Z'),
          },
        },
        orderBy: { startTime: 'asc' },
      });
    });

    it('filters by price range (minPrice and maxPrice)', async () => {
      prisma.event.findMany.mockResolvedValue([]);

      await service.search({ minPrice: 20, maxPrice: 150 });

      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: {
          ticketPrice: {
            gte: 20,
            lte: 150,
          },
        },
        orderBy: { startTime: 'asc' },
      });
    });

    it('combines multiple filters together', async () => {
      const matched = [makeEvent()];
      prisma.event.findMany.mockResolvedValue(matched);

      const result = await service.search({
        name: 'NestJS',
        venue: 'Bengaluru',
        category: EventCategory.CONFERENCE,
        startFrom: '2027-05-01T00:00:00.000Z',
        startTo: '2027-05-31T23:59:59.999Z',
        minPrice: 50,
        maxPrice: 150,
      });

      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: {
          name: { contains: 'NestJS', mode: 'insensitive' },
          venue: { contains: 'Bengaluru', mode: 'insensitive' },
          category: EventCategory.CONFERENCE,
          startTime: {
            gte: new Date('2027-05-01T00:00:00.000Z'),
            lte: new Date('2027-05-31T23:59:59.999Z'),
          },
          ticketPrice: {
            gte: 50,
            lte: 150,
          },
        },
        orderBy: { startTime: 'asc' },
      });
      expect(result).toEqual(matched);
    });
  });

  describe('update', () => {
    it('updates event when valid and allows keeping the same eventCode', async () => {
      const existing = makeEvent();
      const updated = makeEvent({ name: 'NestJS Conf Updated' });
      prisma.event.findUnique.mockResolvedValue(existing);
      prisma.event.update.mockResolvedValue(updated);

      const result = await service.update('event-1', {
        eventCode: 'CONF-2027-01',
        name: 'NestJS Conf Updated',
      });

      expect(prisma.event.update).toHaveBeenCalledWith({
        where: { id: 'event-1' },
        data: {
          eventCode: 'CONF-2027-01',
          name: 'NestJS Conf Updated',
        },
      });
      expect(result).toEqual(updated);
    });

    it('rejects duplicate eventCode when changing code to an existing one with ConflictException', async () => {
      const existing = makeEvent({ id: 'event-1', eventCode: 'CODE-A' });
      const other = makeEvent({ id: 'event-2', eventCode: 'CODE-B' });

      prisma.event.findUnique
        .mockResolvedValueOnce(existing)
        .mockResolvedValueOnce(other);

      await expect(
        service.update('event-1', { eventCode: 'CODE-B' }),
      ).rejects.toThrow(ConflictException);
      expect(prisma.event.update).not.toHaveBeenCalled();
    });

    it('rejects past startTime with BadRequestException', async () => {
      prisma.event.findUnique.mockResolvedValue(makeEvent());

      await expect(
        service.update('event-1', {
          startTime: '2020-01-01T10:00:00.000Z',
        }),
      ).rejects.toThrow(BadRequestException);
      expect(prisma.event.update).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when event does not exist', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(
        service.update('missing-id', { name: 'Nope' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('addSeats', () => {
    it('increments seatsAvailable via assertValidSeatIncrement', async () => {
      const existing = makeEvent({ seatsAvailable: 50 });
      const updated = makeEvent({ seatsAvailable: 75 });
      prisma.event.findUnique.mockResolvedValue(existing);
      prisma.event.update.mockResolvedValue(updated);

      const result = await service.addSeats('event-1', { seats: 25 });

      expect(prisma.event.update).toHaveBeenCalledWith({
        where: { id: 'event-1' },
        data: { seatsAvailable: { increment: 25 } },
      });
      expect(result).toEqual(updated);
    });

    it('rejects invalid seat increment (<= 0 or non-integer) with BadRequestException', async () => {
      await expect(
        service.addSeats('event-1', { seats: 0 }),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.addSeats('event-1', { seats: 1.5 }),
      ).rejects.toThrow(BadRequestException);
      expect(prisma.event.update).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when event does not exist', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(
        service.addSeats('missing-id', { seats: 10 }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('delete', () => {
    it('blocks deletion with ConflictException if confirmed bookings exist', async () => {
      prisma.event.findUnique.mockResolvedValue(makeEvent());
      prisma.booking.count.mockResolvedValue(2);

      await expect(service.delete('event-1')).rejects.toThrow(
        ConflictException,
      );
      expect(prisma.booking.count).toHaveBeenCalledWith({
        where: { eventId: 'event-1', status: BookingStatus.CONFIRMED },
      });
      expect(prisma.event.delete).not.toHaveBeenCalled();
    });

    it('deletes event when no confirmed bookings exist', async () => {
      prisma.event.findUnique.mockResolvedValue(makeEvent());
      prisma.booking.count.mockResolvedValue(0);
      prisma.booking.deleteMany.mockResolvedValue({ count: 1 });
      prisma.event.delete.mockResolvedValue(makeEvent());

      await service.delete('event-1');

      expect(prisma.booking.deleteMany).toHaveBeenCalledWith({
        where: { eventId: 'event-1', status: BookingStatus.CANCELLED },
      });
      expect(prisma.event.delete).toHaveBeenCalledWith({
        where: { id: 'event-1' },
      });
    });

    it('throws NotFoundException when event does not exist', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(service.delete('missing-id')).rejects.toThrow(
        NotFoundException,
      );
      expect(prisma.event.delete).not.toHaveBeenCalled();
    });
  });
});
