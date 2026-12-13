import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class AddSeatsDto {
  @ApiProperty({ example: 25, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  seats: number;
}
