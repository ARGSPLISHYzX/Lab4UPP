import { IsString, IsNotEmpty, MaxLength, IsOptional, IsIn } from 'class-validator';

const validCategories = ['электроника', 'продукты', 'одежда', 'бытовая техника', 'книги', 'спортивные товары'];

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  sku: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsOptional()
  @IsIn(validCategories, { message: 'Category must be one of: ' + validCategories.join(', ') })
  category?: string;
}