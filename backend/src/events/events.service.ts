import { Injectable } from '@nestjs/common';
import { Event } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { AddSeatsDto } from './dto/add-seats.dto.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { SearchEventsDto } from './dto/search-events.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(_dto: CreateEventDto): Promise<Event> {
    throw new Error('Not implemented');
  }

  async findAll(_now?: Date): Promise<Event[]> {
    throw new Error('Not implemented');
  }

  async search(_query: SearchEventsDto): Promise<Event[]> {
    throw new Error('Not implemented');
  }

  async update(_id: string, _dto: UpdateEventDto): Promise<Event> {
    throw new Error('Not implemented');
  }

  async addSeats(_id: string, _dto: AddSeatsDto): Promise<Event> {
    throw new Error('Not implemented');
  }

  async delete(_id: string): Promise<void> {
    throw new Error('Not implemented');
  }
}
