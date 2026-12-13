import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import {
  Booking,
  BookingStatus,
  Event,
  EventCategory,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 'event-1',
    eventCode: 'CONF-2027-01',
    name: 'NestJS Summit',
    venue: 'Main Arena',
    category: EventCategory.CONFERENCE,
    startTime: new Date('2027-05-10T10:00:00.000Z'),
    ticketPrice: new Prisma.Decimal(50),
    seatsAvailable: 10,
    createdAt: new Date('2026-12-01T00:00:00.000Z'),
    updatedAt: new Date('2026-12-01T00:00:00.000Z'),
    ...overrides,
  };
}

function makeBooking(
  overrides: Partial<Booking & { event?: Event }> = {},
): Booking & { event?: Event } {
  return {
    id: 'booking-1',
    userId: 'user-1',
    eventId: 'event-1',
    tickets: 2,
    totalPrice: new Prisma.Decimal(100),
    bookedAt: new Date('2026-12-15T10:00:00.000Z'),
    status: BookingStatus.CONFIRMED,
    ...overrides,
  };
}

describe('BookingsService', () => {
  let service: BookingsService;
  let prisma: {
    event: {
      findUnique: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
    booking: {
      create: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      updateMany: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  const now = new Date('2026-12-15T10:00:00.000Z');

  beforeEach(() => {
    prisma = {
      event: {
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      booking: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        updateMany: jest.fn(),
      },
      $transaction: jest.fn(async (cb) => cb(prisma)),
    };

    service = new BookingsService(prisma as unknown as PrismaService);
  });

  describe('book', () => {
    it('creates CONFIRMED booking, decrements seats atomically, and computes totalPrice with bookedAt', async () => {
      const event = makeEvent({
        ticketPrice: new Prisma.Decimal(19.99),
        seatsAvailable: 10,
      });
      const bookedAt = new Date('2026-12-15T10:00:00.000Z');
      const createdBooking = makeBooking({
        tickets: 3,
        totalPrice: new Prisma.Decimal(59.97),
        bookedAt,
        event,
      });

      prisma.event.findUnique.mockResolvedValue(event);
      prisma.event.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.create.mockResolvedValue(createdBooking);

      const result = await service.book(
        'user-1',
        { eventId: 'event-1', tickets: 3 },
        now,
      );

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(prisma.event.updateMany).toHaveBeenCalledWith({
        where: { id: 'event-1', seatsAvailable: { gte: 3 } },
        data: { seatsAvailable: { decrement: 3 } },
      });
      expect(prisma.booking.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          eventId: 'event-1',
          tickets: 3,
          totalPrice: 59.97,
          status: BookingStatus.CONFIRMED,
        },
        include: { event: true },
      });
      expect(result).toMatchObject({
        id: 'booking-1',
        userId: 'user-1',
        eventId: 'event-1',
        tickets: 3,
        totalPrice: 59.97,
        bookedAt,
        status: BookingStatus.CONFIRMED,
      });
    });

    it('throws ConflictException and leaves seats untouched when tickets > seatsAvailable', async () => {
      const event = makeEvent({ seatsAvailable: 2 });
      prisma.event.findUnique.mockResolvedValue(event);

      await expect(
        service.book('user-1', { eventId: 'event-1', tickets: 5 }, now),
      ).rejects.toThrow(ConflictException);

      expect(prisma.event.updateMany).not.toHaveBeenCalled();
      expect(prisma.event.update).not.toHaveBeenCalled();
      expect(prisma.booking.create).not.toHaveBeenCalled();
      expect(event.seatsAvailable).toBe(2);
    });

    it('throws ConflictException when concurrent updateMany affects 0 rows (race guard)', async () => {
      prisma.event.findUnique.mockResolvedValue(makeEvent({ seatsAvailable: 5 }));
      prisma.event.updateMany.mockResolvedValue({ count: 0 });

      await expect(
        service.book('user-1', { eventId: 'event-1', tickets: 5 }, now),
      ).rejects.toThrow(ConflictException);

      expect(prisma.booking.create).not.toHaveBeenCalled();
    });

    it('throws BadRequestException and leaves seats untouched when event is in the past or started', async () => {
      const pastEvent = makeEvent({
        startTime: new Date('2026-12-10T10:00:00.000Z'),
        seatsAvailable: 10,
      });
      prisma.event.findUnique.mockResolvedValue(pastEvent);

      await expect(
        service.book('user-1', { eventId: 'event-1', tickets: 2 }, now),
      ).rejects.toThrow(BadRequestException);

      expect(prisma.event.updateMany).not.toHaveBeenCalled();
      expect(prisma.booking.create).not.toHaveBeenCalled();
      expect(pastEvent.seatsAvailable).toBe(10);
    });

    it('throws BadRequestException and leaves seats untouched for invalid ticket counts (0, negative, non-integer)', async () => {
      const event = makeEvent({ seatsAvailable: 10 });
      prisma.event.findUnique.mockResolvedValue(event);

      await expect(
        service.book('user-1', { eventId: 'event-1', tickets: 0 }, now),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.book('user-1', { eventId: 'event-1', tickets: -1 }, now),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.book('user-1', { eventId: 'event-1', tickets: 1.5 }, now),
      ).rejects.toThrow(BadRequestException);

      expect(prisma.event.updateMany).not.toHaveBeenCalled();
      expect(prisma.booking.create).not.toHaveBeenCalled();
      expect(event.seatsAvailable).toBe(10);
    });

    it('throws NotFoundException when event does not exist', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(
        service.book('user-1', { eventId: 'missing-event', tickets: 1 }, now),
      ).rejects.toThrow(NotFoundException);
    });

    it('locks totalPrice at booking time even if event ticketPrice changes later', async () => {
      const originalEvent = makeEvent({ ticketPrice: new Prisma.Decimal(50) });
      const createdBooking = makeBooking({
        tickets: 2,
        totalPrice: new Prisma.Decimal(100),
        event: originalEvent,
      });

      prisma.event.findUnique.mockResolvedValue(originalEvent);
      prisma.event.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.create.mockResolvedValue(createdBooking);

      const booking = await service.book(
        'user-1',
        { eventId: 'event-1', tickets: 2 },
        now,
      );

      // Simulate subsequent event price increase from 50 -> 150
      originalEvent.ticketPrice = new Prisma.Decimal(150);
      expect(booking.totalPrice).toBe(100);
    });
  });

  describe('getMyBookings', () => {
    it('returns only bookings belonging to the authenticated userId', async () => {
      const event = makeEvent();
      const userBooking = makeBooking({
        id: 'booking-user-1',
        userId: 'user-1',
        event,
      });
      prisma.booking.findMany.mockResolvedValue([userBooking]);

      const result = await service.getMyBookings('user-1');

      expect(prisma.booking.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        include: { event: true },
        orderBy: { bookedAt: 'desc' },
      });
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: 'booking-user-1',
        userId: 'user-1',
        totalPrice: 100,
      });
    });
  });

  describe('cancel', () => {
    it('cancels CONFIRMED booking for owner before startTime and restores seats atomically', async () => {
      const event = makeEvent({ seatsAvailable: 7 });
      const booking = makeBooking({
        id: 'booking-1',
        userId: 'user-1',
        eventId: 'event-1',
        tickets: 3,
        status: BookingStatus.CONFIRMED,
        event,
      });

      prisma.booking.findUnique.mockResolvedValue(booking);
      prisma.booking.updateMany.mockResolvedValue({ count: 1 });
      prisma.event.update.mockResolvedValue(makeEvent({ seatsAvailable: 10 }));

      const result = await service.cancel('user-1', 'booking-1', now);

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(prisma.booking.updateMany).toHaveBeenCalledWith({
        where: { id: 'booking-1', status: BookingStatus.CONFIRMED },
        data: { status: BookingStatus.CANCELLED },
      });
      expect(prisma.event.update).toHaveBeenCalledWith({
        where: { id: 'event-1' },
        data: { seatsAvailable: { increment: 3 } },
      });
      expect(result.status).toBe(BookingStatus.CANCELLED);
    });

    it('throws ForbiddenException when a non-owner tries to cancel', async () => {
      const booking = makeBooking({
        userId: 'user-1',
        status: BookingStatus.CONFIRMED,
        event: makeEvent(),
      });
      prisma.booking.findUnique.mockResolvedValue(booking);

      await expect(
        service.cancel('other-user', 'booking-1', now),
      ).rejects.toThrow(ForbiddenException);

      expect(prisma.booking.updateMany).not.toHaveBeenCalled();
      expect(prisma.event.update).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when event has already started', async () => {
      const booking = makeBooking({
        userId: 'user-1',
        status: BookingStatus.CONFIRMED,
        event: makeEvent({ startTime: new Date('2026-12-15T10:00:00.000Z') }),
      });
      prisma.booking.findUnique.mockResolvedValue(booking);

      await expect(service.cancel('user-1', 'booking-1', now)).rejects.toThrow(
        BadRequestException,
      );

      expect(prisma.booking.updateMany).not.toHaveBeenCalled();
      expect(prisma.event.update).not.toHaveBeenCalled();
    });

    it('throws ConflictException on double cancel and never double-restores seats', async () => {
      const cancelledBooking = makeBooking({
        userId: 'user-1',
        status: BookingStatus.CANCELLED,
        event: makeEvent({ seatsAvailable: 10 }),
      });
      prisma.booking.findUnique.mockResolvedValue(cancelledBooking);

      await expect(service.cancel('user-1', 'booking-1', now)).rejects.toThrow(
        ConflictException,
      );

      expect(prisma.booking.updateMany).not.toHaveBeenCalled();
      expect(prisma.event.update).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when booking does not exist', async () => {
      prisma.booking.findUnique.mockResolvedValue(null);

      await expect(
        service.cancel('user-1', 'missing-booking', now),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
