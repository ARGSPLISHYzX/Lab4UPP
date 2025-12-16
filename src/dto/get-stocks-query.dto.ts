import { IsNumber, IsOptional, Min } from 'class-validator';

export class GetStocksQueryDto {
  @IsNumber()
  @IsOptional()
  @Min(1)
  warehouseId?: number;

  @IsNumber()
  @IsOptional()
  @Min(1)
  productId?: number;
}