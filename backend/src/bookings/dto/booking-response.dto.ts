import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Booking, BookingStatus, Event, EventCategory } from '@prisma/client';

export class BookingEventSummaryDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'CONF-2027-01' })
  eventCode: string;

  @ApiProperty({ example: 'NestJS Summit 2027' })
  name: string;

  @ApiProperty({ example: 'Bengaluru Convention Center' })
  venue: string;

  @ApiProperty({ enum: EventCategory })
  category: EventCategory;

  @ApiProperty({ example: '2027-05-10T10:00:00.000Z' })
  startTime: Date;

  @ApiProperty({ example: 99.5 })
  ticketPrice: number;
}

export type BookingWithOptionalEvent = Booking & {
  event?: Event;
};

export class BookingResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty({ format: 'uuid' })
  eventId: string;

  @ApiProperty({ example: 2 })
  tickets: number;

  @ApiProperty({ example: 199.0 })
  totalPrice: number;

  @ApiProperty({ example: '2026-12-13T18:45:00.000Z' })
  bookedAt: Date;

  @ApiProperty({ enum: BookingStatus })
  status: BookingStatus;

  @ApiPropertyOptional({ type: () => BookingEventSummaryDto })
  event?: BookingEventSummaryDto;

  static fromPrisma(booking: BookingWithOptionalEvent): BookingResponseDto {
    const dto: BookingResponseDto = {
      id: booking.id,
      userId: booking.userId,
      eventId: booking.eventId,
      tickets: booking.tickets,
      totalPrice: Number(booking.totalPrice),
      bookedAt: booking.bookedAt,
      status: booking.status,
    };

    if (booking.event) {
      dto.event = {
        id: booking.event.id,
        eventCode: booking.event.eventCode,
        name: booking.event.name,
        venue: booking.event.venue,
        category: booking.event.category,
        startTime: booking.event.startTime,
        ticketPrice: Number(booking.event.ticketPrice),
      };
    }

    return dto;
  }
}
