import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class AddSeatsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  seats: number;
}