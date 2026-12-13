import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookTicketsDto } from './dto/book-tickets.dto.js';
import { BookingResponseDto } from './dto/booking-response.dto.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async book(
    _userId: string,
    _dto: BookTicketsDto,
    _now?: Date,
  ): Promise<BookingResponseDto> {
    throw new Error('Not implemented');
  }
}
