import { Controller, Get, Post, Body, HttpCode, HttpStatus, UsePipes, ValidationPipe } from '@nestjs/common';
import { Product } from '../entities/Product';
import { Batch } from '../entities/Batch';
import { CreateBatchDto } from '../dto/batch.dto';

// Mock service for demonstration - now exported for testing
export class ProductService {
  async findAll(): Promise<Product[]> {
    // In a real implementation, this would query the database
    return [];
  }
}

export class BatchService {
  async create(
    productId: number,
    warehouseId: number,
    locationId: number,
    supplier: string,
    productionDate: Date,
    expiryDate: Date,
    quantity: number
  ): Promise<Batch> {
    // In a real implementation, this would create a batch in the database
    const batch = new Batch();
    batch.productId = productId;
    batch.warehouseId = warehouseId;
    batch.locationId = locationId;
    batch.supplier = supplier;
    batch.productionDate = productionDate;
    batch.expiryDate = expiryDate;
    batch.quantity = quantity;
    return batch;
  }
}

@Controller('api/products-batches')
export class ProductBatchController {
  private productService = new ProductService();
  private batchService = new BatchService();

  @Get('/products')
  @HttpCode(HttpStatus.OK)
  async getAllProducts(): Promise<Product[]> {
    return this.productService.findAll();
  }

  @Post('/batches')
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ transform: true }))
  async createBatch(@Body() createBatchDto: CreateBatchDto): Promise<Batch> {
    const { 
      productId, 
      warehouseId, 
      locationId, 
      supplier, 
      productionDate, 
      expiryDate, 
      quantity 
    } = createBatchDto;
    
    const prodDate = productionDate ? new Date(productionDate) : undefined;
    const expDate = expiryDate ? new Date(expiryDate) : undefined;
    
    return this.batchService.create(
      productId,
      warehouseId,
      locationId,
      supplier,
      prodDate,
      expDate,
      quantity
    );
  }
}