import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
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
import { Role } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorators.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { AddSeatsDto } from './dto/add-seats.dto.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { SearchEventsDto } from './dto/search-events.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { EventsService } from './events.service.js';

@ApiTags('Events')
@Controller('api/events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'List upcoming events' })
  @ApiOkResponse({ description: 'Upcoming events returned' })
  findAll() {
    return this.eventsService.findAll();
  }

  @Get('search')
  @ApiOperation({ summary: 'Search events with optional filters' })
  @ApiOkResponse({ description: 'Filtered events returned' })
  @ApiBadRequestResponse({ description: 'Invalid search query parameters' })
  search(@Query() query: SearchEventsDto) {
    return this.eventsService.search(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get event details by ID' })
  @ApiOkResponse({ description: 'Event returned' })
  @ApiNotFoundResponse({ description: 'Event not found' })
  findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new event (Admin only)' })
  @ApiCreatedResponse({ description: 'Event created' })
  @ApiBadRequestResponse({ description: 'Validation failed or past startTime' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
  @ApiForbiddenResponse({ description: 'Admin role required' })
  @ApiConflictResponse({ description: 'Duplicate eventCode' })
  create(@Body() dto: CreateEventDto) {
    return this.eventsService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an event (Admin only)' })
  @ApiOkResponse({ description: 'Event updated' })
  @ApiBadRequestResponse({ description: 'Validation failed or past startTime' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
  @ApiForbiddenResponse({ description: 'Admin role required' })
  @ApiNotFoundResponse({ description: 'Event not found' })
  @ApiConflictResponse({ description: 'Duplicate eventCode' })
  update(@Param('id') id: string, @Body() dto: UpdateEventDto) {
    return this.eventsService.update(id, dto);
  }

  @Patch(':id/seats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add seats to an event (Admin only)' })
  @ApiOkResponse({ description: 'Seats incremented' })
  @ApiBadRequestResponse({ description: 'Invalid seat count' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
  @ApiForbiddenResponse({ description: 'Admin role required' })
  @ApiNotFoundResponse({ description: 'Event not found' })
  addSeats(@Param('id') id: string, @Body() dto: AddSeatsDto) {
    return this.eventsService.addSeats(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete an event (Admin only)' })
  @ApiOkResponse({ description: 'Event deleted' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
  @ApiForbiddenResponse({ description: 'Admin role required' })
  @ApiNotFoundResponse({ description: 'Event not found' })
  @ApiConflictResponse({ description: 'Event has confirmed bookings' })
  remove(@Param('id') id: string) {
    return this.eventsService.delete(id);
  }
}
