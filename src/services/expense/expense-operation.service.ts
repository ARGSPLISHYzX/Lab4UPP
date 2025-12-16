import { Injectable } from '@nestjs/common';
import { Repository, DataSource } from 'typeorm';
import { Batch } from '../../entities/Batch';
import { Document, DocumentType } from '../../entities/Document';
import { DocumentItem } from '../../entities/DocumentItem';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../../entities/User';

@Injectable()
export class ExpenseOperationService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
    @InjectRepository(DocumentItem)
    private documentItemRepository: Repository<DocumentItem>,
    private dataSource: DataSource,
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

  /**
   * Create an expense operation using FIFO logic to select the appropriate batch
   * @param productId The ID of the product to expense
   * @param quantity The quantity to expense
   * @param userId The ID of the user creating the operation
   * @param locationId Optional location ID
   * @returns The created document
   */
  async createExpenseOperation(
    productId: number,
    quantity: number,
    userId: number,
    locationId?: number,
  ): Promise<Document> {
    return await this.dataSource.transaction(async (transactionalEntityManager) => {
      // Find the appropriate batch using FIFO
      const batch = await this.selectFifoBatchForExpense(productId);
      
      if (!batch) {
        throw new Error(`No available batches for product ID ${productId} to perform expense operation`);
      }

      if (batch.quantity < quantity) {
        throw new Error(`Insufficient quantity in batch ${batch.id}. Available: ${batch.quantity}, Requested: ${quantity}`);
      }

      // Create a new document for the expense operation
      const expenseDocument = new Document();
      expenseDocument.type = DocumentType.Expense; // Assuming we have this enum
      expenseDocument.status = 'completed'; // Set appropriate status
      expenseDocument.createdBy = userId;
      
      const savedDocument = await transactionalEntityManager.save(Document, expenseDocument);

      // Create a document item linked to the selected batch
      const documentItem = new DocumentItem();
      documentItem.documentId = savedDocument.id;
      documentItem.batchId = batch.id;
      documentItem.quantityExpected = quantity;
      documentItem.quantityActual = quantity;
      
      await transactionalEntityManager.save(DocumentItem, documentItem);

      // Update the batch quantity
      batch.quantity -= quantity;
      await transactionalEntityManager.save(Batch, batch);

      // Return the updated document
      return savedDocument;
    });
  }
}