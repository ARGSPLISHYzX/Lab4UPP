import { IsNumber, IsString, IsDateString, IsOptional, Min, IsArray } from 'class-validator';

export class CreateBatchDto {
  @IsNumber()
  @Min(1)
  productId: number;

  @IsNumber()
  @Min(1)
  warehouseId: number;

  @IsNumber()
  @Min(1)
  locationId: number;

  @IsString()
  @IsOptional()
  supplier?: string;

  @IsDateString()
  productionDate: string;

  @IsDateString()
  expiryDate: string;

  @IsNumber()
  @Min(0)
  quantity: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  serialNumbers?: string[];
}