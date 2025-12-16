import { IsNumber, Min } from 'class-validator';

export class CreateMovementDto {
  @IsNumber()
  @Min(1)
  batchId: number;

  @IsNumber()
  @Min(1)
  fromLocationId: number;

  @IsNumber()
  @Min(1)
  toLocationId: number;
}