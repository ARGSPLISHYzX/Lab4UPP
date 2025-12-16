import { Controller, Get, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { DocumentItem } from '../../entities/DocumentItem';
import { Batch } from '../../entities/Batch';
import { Product } from '../../entities/Product';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { IncomingDocumentItem } from '../../dto/incoming-document-item.dto';

@Controller('api/documents/incoming')
export class IncomingDocumentsController {
  constructor(
    @InjectRepository(DocumentItem)
    private documentItemRepository: Repository<DocumentItem>,
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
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
}