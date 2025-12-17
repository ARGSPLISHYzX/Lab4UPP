import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Batch } from '../../entities/Batch';
import { Product } from '../../entities/Product';
import { LocationHistory } from '../../entities/location/LocationHistory';

export interface StockReportItem {
  productId: number;
  sku: string;
  name: string;
  category: string;
  totalQuantity: number;
  warehouseId: number;
}

export interface ExpiredReportItem {
  batchId: number;
  productId: number;
  sku: string;
  name: string;
  expiryDate: Date;
  quantity: number;
}

export interface MovementHistoryItem {
  movedAt: Date;
  sku: string;
  productName: string;
  fromLocationCode: string;
  toLocationCode: string;
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(LocationHistory)
    private locationHistoryRepository: Repository<LocationHistory>,
  ) {}

  async getStockReport(warehouseId?: number, category?: string, startDate?: Date, endDate?: Date): Promise<StockReportItem[]> {
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .innerJoin('batch.product', 'product')
      .select([
        'batch.productId as productId',
        'product.sku as sku',
        'product.name as name',
        'product.category as category',
        'SUM(batch.quantity) as totalQuantity',
        'batch.warehouseId as warehouseId'
      ])
      .where('batch.quantity > 0')
      .groupBy('batch.productId, product.sku, product.name, product.category, batch.warehouseId');

    if (warehouseId) {
      queryBuilder.andWhere('batch.warehouseId = :warehouseId', { warehouseId });
    }

    if (category) {
      queryBuilder.andWhere('product.category = :category', { category });
    }

    if (startDate) {
      queryBuilder.andWhere('batch.expiryDate >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('batch.expiryDate <= :endDate', { endDate });
    }

    const results = await queryBuilder.getRawMany();

    return results.map(result => ({
      productId: result.productId,
      sku: result.sku,
      name: result.name,
      category: result.category || 'N/A',
      totalQuantity: parseInt(result.totalQuantity, 10),
      warehouseId: result.warehouseId,
    }));
  }

  async getExpiredReport(warehouseId?: number, category?: string, startDate?: Date, endDate?: Date): Promise<ExpiredReportItem[]> {
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .innerJoin('batch.product', 'product')
      .select([
        'batch.id as batchId',
        'batch.productId as productId',
        'product.sku as sku',
        'product.name as name',
        'batch.expiryDate as expiryDate',
        'batch.quantity as quantity'
      ])
      .where('batch.isExpired = true');

    if (warehouseId) {
      queryBuilder.andWhere('batch.warehouseId = :warehouseId', { warehouseId });
    }

    if (category) {
      queryBuilder.andWhere('product.category = :category', { category });
    }

    if (startDate) {
      queryBuilder.andWhere('batch.expiryDate >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('batch.expiryDate <= :endDate', { endDate });
    }

    const results = await queryBuilder.getRawMany();

    return results.map(result => ({
      batchId: result.batchId,
      productId: result.productId,
      sku: result.sku,
      name: result.name,
      expiryDate: result.expiryDate,
      quantity: result.quantity,
    }));
  }

  async getMovementHistory(startDate?: Date, endDate?: Date): Promise<MovementHistoryItem[]> {
    const queryBuilder = this.locationHistoryRepository.createQueryBuilder('locationHistory')
      .innerJoin('locationHistory.batch', 'batch')
      .innerJoin('batch.product', 'product')
      .leftJoin('locationHistory.fromLocation', 'fromLocation')
      .leftJoin('locationHistory.toLocation', 'toLocation')
      .select([
        'locationHistory.movedAt as movedAt',
        'product.sku as sku',
        'product.name as productName',
        'fromLocation.code as fromLocationCode',
        'toLocation.code as toLocationCode'
      ]);

    if (startDate) {
      queryBuilder.andWhere('locationHistory.movedAt >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('locationHistory.movedAt <= :endDate', { endDate });
    }

    const results = await queryBuilder.getRawMany();

    return results.map(result => ({
      movedAt: result.movedAt,
      sku: result.sku,
      productName: result.productName,
      fromLocationCode: result.fromLocationCode,
      toLocationCode: result.toLocationCode,
    }));
  }

  async getTotalStockCount(): Promise<number> {
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .select('SUM(batch.quantity)', 'total')
      .where('batch.quantity > 0');
      
    const result = await queryBuilder.getRawOne();
    return result ? parseInt(result.total, 10) : 0;
  }

  async getExpiredBatchesCount(): Promise<number> {
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .where('batch.isExpired = true');
      
    return await queryBuilder.getCount();
  }

  async getTotalStockCount(): Promise<number> {
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .select('SUM(batch.quantity)', 'total')
      .where('batch.quantity > 0');

    const result = await queryBuilder.getRawOne();
    return result ? parseInt(result.total, 10) : 0;
  }

  async getExpiredBatchesCount(): Promise<number> {
    const queryBuilder = this.batchRepository.createQueryBuilder('batch')
      .where('batch.isExpired = true');

    return await queryBuilder.getCount();
  }

  async getRecentMovementsCount(hours: number = 24): Promise<number> {
    const dateThreshold = new Date();
    dateThreshold.setHours(dateThreshold.getHours() - hours);

    const queryBuilder = this.locationHistoryRepository.createQueryBuilder('locationHistory')
      .where('locationHistory.movedAt >= :dateThreshold', { dateThreshold });

    return await queryBuilder.getCount();
  }
}