import { ApiProperty } from '@nestjs/swagger';
import { EventCategory } from '@prisma/client';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  Min,
} from 'class-validator';

export class CreateEventDto {
  @ApiProperty({ example: 'CONF-2027-01' })
  @IsString()
  @IsNotEmpty()
  eventCode: string;

  @ApiProperty({ example: 'NestJS Summit 2027' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Bengaluru Convention Center' })
  @IsString()
  @IsNotEmpty()
  venue: string;

  @ApiProperty({ enum: EventCategory, example: EventCategory.CONFERENCE })
  @IsEnum(EventCategory)
  category: EventCategory;

  @ApiProperty({ example: '2027-05-10T10:00:00.000Z' })
  @IsDateString()
  startTime: string;

  @ApiProperty({ example: 99.5, minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  ticketPrice: number;

  @ApiProperty({ example: 150, minimum: 0 })
  @IsInt()
  @Min(0)
  seatsAvailable: number;
}
