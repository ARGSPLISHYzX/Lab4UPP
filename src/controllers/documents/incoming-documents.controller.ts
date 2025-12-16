import { Controller, Get, Post, Param, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { DocumentItem } from '../../entities/DocumentItem';
import { Batch } from '../../entities/Batch';
import { Product } from '../../entities/Product';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { IncomingDocumentItem } from '../../dto/incoming-document-item.dto';
import { SystemLog } from '../../entities/SystemLog';
import { QuantityComparisonResult } from './incoming-documents.controller';

export interface QuantityComparisonResult {
  expectedQuantity: number;
  actualQuantity: number;
  difference: number; // positive means more received than expected, negative means less
  variancePercentage: number; // percentage difference relative to expected
  isMatch: boolean; // true if quantities match exactly
  status: 'exact_match' | 'over_received' | 'under_received' | 'zero_expected';
}

@Controller('api/documents/incoming')
export class IncomingDocumentsController {
  constructor(
    @InjectRepository(DocumentItem)
    private documentItemRepository: Repository<DocumentItem>,
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(SystemLog)
    private systemLogRepository: Repository<SystemLog>,
  ) {}

  @Get('/:id/items')
  @HttpCode(HttpStatus.OK)
  async getIncomingDocumentItems(
    @Param('id') documentId: number,
  ): Promise<IncomingDocumentItem[]> {
    // Get document items for the specified document ID
    const documentItems = await this.documentItemRepository
      .createQueryBuilder('documentItem')
      .leftJoinAndSelect('documentItem.batch', 'batch')
      .leftJoinAndSelect('batch.product', 'product')
      .where('documentItem.documentId = :documentId', { documentId })
      .getMany();

    // Transform the results to match the expected response format
    return documentItems.map(item => {
      const itemData: IncomingDocumentItem = {
        id: item.id,
        productId: item.batch?.product.id || item.batch?.productId,
        productName: item.batch?.product.name || 'Unknown',
        productSku: item.batch?.product.sku || 'Unknown',
        expectedQuantity: item.quantityExpected,
      };

      // Add batch info if available
      if (item.batch) {
        itemData.batchInfo = {
          productionDate: item.batch.productionDate,
          expiryDate: item.batch.expiryDate,
          supplier: item.batch.supplier || 'Unknown',
        };
      }

      return itemData;
    });
  }

  /**
   * Endpoint to log a discrepancy for an incoming document
   */
  @Post('/:documentId/items/:itemId/discrepancy')
  @HttpCode(HttpStatus.OK)
  async logDiscrepancy(
    @Param('documentId') documentId: number,
    @Param('itemId') itemId: number,
    @Body() discrepancyData: { expectedQuantity: number, actualQuantity: number, userId: number, note?: string }
  ) {
    // Calculate the discrepancy details
    const difference = discrepancyData.actualQuantity - discrepancyData.expectedQuantity;
    const variancePercentage = discrepancyData.expectedQuantity !== 0 
      ? (difference / discrepancyData.expectedQuantity) * 100 
      : 0;

    // Create a log entry for the discrepancy
    const logEntry = new SystemLog();
    logEntry.level = 'info';
    logEntry.message = `Discrepancy detected for document ${documentId}, item ${itemId}: expected ${discrepancyData.expectedQuantity}, actual ${discrepancyData.actualQuantity}`;
    logEntry.source = 'IncomingOperations';
    logEntry.operationType = 'incoming_discrepancy';
    logEntry.userId = discrepancyData.userId;
    logEntry.documentId = documentId;
    logEntry.metadata = {
      expectedQuantity: discrepancyData.expectedQuantity,
      actualQuantity: discrepancyData.actualQuantity,
      difference: difference,
      variancePercentage: variancePercentage,
      note: discrepancyData.note || null,
      processedAt: new Date().toISOString()
    };

    await this.systemLogRepository.save(logEntry);

    return {
      success: true,
      logId: logEntry.id,
      message: 'Discrepancy logged successfully'
    };
  }

  /**
   * Compares the expected quantity with the actual quantity and calculates variance
   * @param expected Expected quantity from the invoice
   * @param actual Actual quantity received
   * @returns Comparison result with difference and status
   */
  protected calculateQuantityComparison(expected: number, actual: number): QuantityComparisonResult {
    const difference = actual - expected;
    const variancePercentage = expected !== 0 ? (difference / expected) * 100 : 0;
    const isMatch = expected === actual;
    
    let status: QuantityComparisonResult['status'] = 'exact_match';
    if (expected === 0 && actual > 0) {
      status = 'over_received';
    } else if (actual > expected) {
      status = 'over_received';
    } else if (actual < expected) {
      status = 'under_received';
    } else if (expected === 0) {
      status = 'zero_expected';
    }

    return {
      expectedQuantity: expected,
      actualQuantity: actual,
      difference,
      variancePercentage,
      isMatch,
      status,
    };
  }
}