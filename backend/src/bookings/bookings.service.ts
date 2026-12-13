import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import {
  assertFutureEventDate,
  InvalidEventDateError,
  PastEventDateError,
} from '../events/domain/event-date.validator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  calculateBookingTotal,
  InvalidBookingPriceError,
} from './domain/booking-price.calculator.js';
import {
  assertCanCancelBooking,
  BookingAlreadyCancelledError,
  BookingOwnershipError,
  CancellationPolicyInput,
  CancellationWindowClosedError,
} from './domain/cancellation.policy.js';
import {
  assertValidTicketCount,
  InsufficientSeatsError,
  InvalidTicketCountError,
} from './domain/ticket-count.validator.js';
import { BookTicketsDto } from './dto/book-tickets.dto.js';
import { BookingResponseDto } from './dto/booking-response.dto.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async book(
    userId: string,
    dto: BookTicketsDto,
    now: Date = new Date(),
  ): Promise<BookingResponseDto> {
    this.validateTickets(dto.tickets);

    return this.prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: dto.eventId } });
      if (!event) {
        throw new NotFoundException(`Event ${dto.eventId} not found`);
      }

      this.validateEventBookable(event.startTime, now);
      this.validateTickets(dto.tickets, event.seatsAvailable);

      const decremented = await tx.event.updateMany({
        where: {
          id: dto.eventId,
          seatsAvailable: { gte: dto.tickets },
        },
        data: {
          seatsAvailable: { decrement: dto.tickets },
        },
      });
      if (decremented.count === 0) {
        throw new ConflictException(
          `Requested ${dto.tickets} ticket(s), but insufficient seats available`,
        );
      }

      const totalPrice = this.computeTotalPrice(
        Number(event.ticketPrice),
        dto.tickets,
      );

      const booking = await tx.booking.create({
        data: {
          userId,
          eventId: dto.eventId,
          tickets: dto.tickets,
          totalPrice,
          status: BookingStatus.CONFIRMED,
        },
        include: { event: true },
      });

      return BookingResponseDto.fromPrisma(booking);
    });
  }

  async getMyBookings(userId: string): Promise<BookingResponseDto[]> {
    const bookings = await this.prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
    return bookings.map((booking) => BookingResponseDto.fromPrisma(booking));
  }

  async cancel(
    userId: string,
    bookingId: string,
    now: Date = new Date(),
  ): Promise<BookingResponseDto> {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });
      if (!booking) {
        throw new NotFoundException(`Booking ${bookingId} not found`);
      }

      this.validateCancellation({
        bookingUserId: booking.userId,
        requesterUserId: userId,
        status: booking.status,
        eventStartTime: booking.event.startTime,
        now,
      });

      const flipped = await tx.booking.updateMany({
        where: { id: bookingId, status: BookingStatus.CONFIRMED },
        data: { status: BookingStatus.CANCELLED },
      });
      if (flipped.count === 0) {
        throw new ConflictException('Booking is already cancelled');
      }

      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });

      return BookingResponseDto.fromPrisma({
        ...booking,
        status: BookingStatus.CANCELLED,
      });
    });
  }

  private validateCancellation(input: CancellationPolicyInput): void {
    try {
      assertCanCancelBooking(input);
    } catch (error) {
      if (error instanceof BookingOwnershipError) {
        throw new ForbiddenException(error.message);
      }
      if (error instanceof BookingAlreadyCancelledError) {
        throw new ConflictException(error.message);
      }
      if (error instanceof CancellationWindowClosedError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  private validateTickets(
    tickets: number,
    seatsAvailable: number = Number.MAX_SAFE_INTEGER,
  ): void {
    try {
      assertValidTicketCount(tickets, seatsAvailable);
    } catch (error) {
      if (error instanceof InvalidTicketCountError) {
        throw new BadRequestException(error.message);
      }
      if (error instanceof InsufficientSeatsError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  private validateEventBookable(startTime: Date, now: Date): void {
    try {
      assertFutureEventDate(startTime, now);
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

  private computeTotalPrice(ticketPrice: number, tickets: number): number {
    try {
      return calculateBookingTotal(ticketPrice, tickets);
    } catch (error) {
      if (error instanceof InvalidBookingPriceError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }
}
