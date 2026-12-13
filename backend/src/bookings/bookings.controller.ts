import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { BookingsService } from './bookings.service.js';
import { BookTicketsDto } from './dto/book-tickets.dto.js';
import { BookingResponseDto } from './dto/booking-response.dto.js';

@ApiTags('Bookings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Book tickets for an upcoming event' })
  @ApiCreatedResponse({
    description: 'Tickets booked',
    type: BookingResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid payload, ticket count, or event already started',
  })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
  @ApiNotFoundResponse({ description: 'Event not found' })
  @ApiConflictResponse({ description: 'Insufficient seats available' })
  book(
    @CurrentUser() user: JwtPayload,
    @Body() dto: BookTicketsDto,
  ): Promise<BookingResponseDto> {
    return this.bookingsService.book(user.sub, dto);
  }

  @Get('me')
  @ApiOperation({ summary: 'List bookings for the authenticated user' })
  @ApiOkResponse({
    description: 'User bookings returned',
    type: [BookingResponseDto],
  })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
  getMyBookings(
    @CurrentUser() user: JwtPayload,
  ): Promise<BookingResponseDto[]> {
    return this.bookingsService.getMyBookings(user.sub);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel an owned booking before event start time' })
  @ApiOkResponse({
    description: 'Booking cancelled and seats restored',
    type: BookingResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Event has already started; cancellation window closed',
  })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
  @ApiForbiddenResponse({
    description: 'Only the booking owner can cancel this booking',
  })
  @ApiNotFoundResponse({ description: 'Booking not found' })
  @ApiConflictResponse({ description: 'Booking is already cancelled' })
  cancel(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ): Promise<BookingResponseDto> {
    return this.bookingsService.cancel(user.sub, id);
  }
}
