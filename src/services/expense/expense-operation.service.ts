import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Batch } from '../../entities/Batch';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class ExpenseOperationService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
  ) {}

  /**
   * Get batches for a product ordered by production date (FIFO)
   * @param productId The ID of the product
   * @returns List of batches ordered by production date ascending
   */
  async getBatchesForProductFifo(productId: number): Promise<Batch[]> {
    return await this.batchRepository
      .createQueryBuilder('batch')
      .where('batch.productId = :productId', { productId })
      .orderBy('batch.productionDate', 'ASC')
      .getMany();
  }

  /**
   * Select the first batch according to FIFO logic for expense operations
   * @param productId The ID of the product
   * @returns The batch that should be used first (earliest production date) or null if no batches available
   */
  async selectFifoBatchForExpense(productId: number): Promise<Batch | null> {
    const batches = await this.getBatchesForProductFifo(productId);
    
    // Return the first batch (earliest production date) that has quantity > 0
    return batches.find(batch => batch.quantity > 0) || null;
  }
}