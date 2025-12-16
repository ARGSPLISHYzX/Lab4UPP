import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Batch } from '../../entities/Batch';
import { Product } from '../../entities/Product';
import { GetStocksQueryDto } from '../../dto/get-stocks-query.dto';

export interface StockItem {
  batchId: number;
  productId: number;
  productSku: string;
  productName: string;
  productionDate: Date;
  expiryDate: Date;
  quantity: number;
  warehouseId: number;
  locationId: number;
  isExpired: boolean;
}

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async getStocks(query: GetStocksQueryDto): Promise<StockItem[]> {
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .innerJoinAndSelect('batch.product', 'product')
      .select([
        'batch.id as batchId',
        'batch.productId as productId',
        'product.sku as productSku',
        'product.name as productName',
        'batch.productionDate as productionDate',
        'batch.expiryDate as expiryDate',
        'batch.quantity as quantity',
        'batch.warehouseId as warehouseId',
        'batch.locationId as locationId',
        'batch.isExpired as isExpired'
      ]);

    if (query.warehouseId) {
      queryBuilder.andWhere('batch.warehouseId = :warehouseId', { warehouseId: query.warehouseId });
    }

    if (query.productId) {
      queryBuilder.andWhere('batch.productId = :productId', { productId: query.productId });
    }

    // Only include batches with quantity > 0
    queryBuilder.andWhere('batch.quantity > 0');

    const results = await queryBuilder.getRawMany();
    
    return results.map(result => ({
      batchId: result.batchId,
      productId: result.productId,
      productSku: result.productSku,
      productName: result.productName,
      productionDate: result.productionDate,
      expiryDate: result.expiryDate,
      quantity: result.quantity,
      warehouseId: result.warehouseId,
      locationId: result.locationId,
      isExpired: result.isExpired,
    }));
  }
}