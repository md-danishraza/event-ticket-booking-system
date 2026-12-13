import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Event, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  assertUniqueEventCode,
  DuplicateEventCodeError,
  InvalidEventCodeError,
} from './domain/event-code.validator.js';
import {
  assertFutureEventDate,
  InvalidEventDateError,
  PastEventDateError,
} from './domain/event-date.validator.js';
import {
  assertValidSeatIncrement,
  InvalidSeatCountError,
} from './domain/seat.validator.js';
import { AddSeatsDto } from './dto/add-seats.dto.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { SearchEventsDto } from './dto/search-events.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEventDto): Promise<Event> {
    const startTime = this.parseAndValidateFutureDate(dto.startTime);
    const eventCode = await this.ensureUniqueEventCode(dto.eventCode);

    return this.prisma.event.create({
      data: {
        eventCode,
        name: dto.name,
        venue: dto.venue,
        category: dto.category,
        startTime,
        ticketPrice: dto.ticketPrice,
        seatsAvailable: dto.seatsAvailable,
      },
    });
  }

  async findAll(now: Date = new Date()): Promise<Event[]> {
    return this.prisma.event.findMany({
      where: { startTime: { gt: now } },
      orderBy: { startTime: 'asc' },
    });
  }

  async search(query: SearchEventsDto): Promise<Event[]> {
    const where: Prisma.EventWhereInput = {};

    const name = query.name?.trim();
    if (name) {
      where.name = { contains: name, mode: 'insensitive' };
    }

    const venue = query.venue?.trim();
    if (venue) {
      where.venue = { contains: venue, mode: 'insensitive' };
    }

    if (query.category !== undefined) {
      where.category = query.category;
    }

    if (query.startFrom !== undefined || query.startTo !== undefined) {
      where.startTime = {
        ...(query.startFrom ? { gte: new Date(query.startFrom) } : {}),
        ...(query.startTo ? { lte: new Date(query.startTo) } : {}),
      };
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.ticketPrice = {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      };
    }

    return this.prisma.event.findMany({
      where,
      orderBy: { startTime: 'asc' },
    });
  }

  async update(id: string, dto: UpdateEventDto): Promise<Event> {
    const existing = await this.findEventOrThrow(id);

    const data: Prisma.EventUpdateInput = {};
    if (dto.eventCode !== undefined) {
      data.eventCode = await this.ensureUniqueEventCode(
        dto.eventCode,
        existing.eventCode,
      );
    }
    if (dto.startTime !== undefined) {
      data.startTime = this.parseAndValidateFutureDate(dto.startTime);
    }
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.venue !== undefined) data.venue = dto.venue;
    if (dto.category !== undefined) data.category = dto.category;
    if (dto.ticketPrice !== undefined) data.ticketPrice = dto.ticketPrice;
    if (dto.seatsAvailable !== undefined) {
      data.seatsAvailable = dto.seatsAvailable;
    }

    return this.prisma.event.update({
      where: { id },
      data,
    });
  }

  async addSeats(id: string, dto: AddSeatsDto): Promise<Event> {
    try {
      assertValidSeatIncrement(dto.seats);
    } catch (error) {
      if (error instanceof InvalidSeatCountError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }

    await this.findEventOrThrow(id);

    return this.prisma.event.update({
      where: { id },
      data: {
        seatsAvailable: { increment: dto.seats },
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.findEventOrThrow(id);

    const confirmedBookings = await this.prisma.booking.count({
      where: { eventId: id, status: BookingStatus.CONFIRMED },
    });
    if (confirmedBookings > 0) {
      throw new ConflictException(
        'Cannot delete event with existing confirmed bookings',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.booking.deleteMany({
        where: { eventId: id, status: BookingStatus.CANCELLED },
      });
      await tx.event.delete({ where: { id } });
    });
  }

  private async ensureUniqueEventCode(
    eventCode: string,
    currentEventCode?: string,
  ): Promise<string> {
    const normalized = eventCode.trim();
    try {
      await assertUniqueEventCode(normalized, async (code) => {
        if (currentEventCode !== undefined && code === currentEventCode) {
          return false;
        }
        const existing = await this.prisma.event.findUnique({
          where: { eventCode: code },
        });
        return existing !== null;
      });
      return normalized;
    } catch (error) {
      if (error instanceof DuplicateEventCodeError) {
        throw new ConflictException(error.message);
      }
      if (error instanceof InvalidEventCodeError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  private parseAndValidateFutureDate(dateString: string): Date {
    const parsed = new Date(dateString);
    try {
      assertFutureEventDate(parsed);
      return parsed;
    } catch (error) {
      if (
        error instanceof InvalidEventDateError ||
        error instanceof PastEventDateError
      ) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  private async findEventOrThrow(id: string): Promise<Event> {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new NotFoundException(`Event ${id} not found`);
    }
    return event;
  }
}
