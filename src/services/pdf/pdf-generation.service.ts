import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { Document } from '../../entities/Document';
import { DocumentItem } from '../../entities/DocumentItem';
import { Batch } from '../../entities/Batch';
import { Product } from '../../entities/Product';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TemplateDocument } from '../../entities/TemplateDocument';

@Injectable()
export class PdfGenerationService {
  constructor(
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
    @InjectRepository(DocumentItem)
    private documentItemRepository: Repository<DocumentItem>,
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(TemplateDocument)
    private templateRepository: Repository<TemplateDocument>,
  ) {}

  /**
   * Generates a PDF for a given document using the appropriate template
   * @param documentId The ID of the document to generate PDF for
   * @param userId The user who requested the PDF generation
   * @returns The path to the generated PDF file
   */
  async generatePdf(documentId: number, userId: number): Promise<string> {
    // Fetch the document
    const document = await this.documentRepository.findOne({
      where: { id: documentId },
    });

    if (!document) {
      throw new Error(`Document with ID ${documentId} not found`);
    }

    // Fetch document items
    const documentItems = await this.documentItemRepository
      .createQueryBuilder('documentItem')
      .leftJoinAndSelect('documentItem.batch', 'batch')
      .leftJoinAndSelect('batch.product', 'product')
      .where('documentItem.documentId = :documentId', { documentId })
      .getMany();

    // Fetch the appropriate template for this document type
    const template = await this.templateRepository.findOne({
      where: {
        type: document.type as any, // Using 'as any' to avoid strict type checking
        isActive: true,
      },
    });

    if (!template) {
      throw new Error(`No active template found for document type: ${document.type}`);
    }

    // Prepare document data for the PDF
    const documentData = {
      id: document.id,
      type: document.type,
      status: document.status,
      createdAt: document.createdAt,
      createdBy: document.createdBy,
      items: documentItems.map(item => ({
        productId: item.batch?.product.id,
        productName: item.batch?.product.name,
        productSku: item.batch?.product.sku,
        quantityExpected: item.quantityExpected,
        quantityActual: item.quantityActual,
        batchId: item.batch?.id,
        productionDate: item.batch?.productionDate,
        expiryDate: item.batch?.expiryDate,
        supplier: item.batch?.supplier,
      })),
    };

    // Generate the PDF based on the template and document data
    const pdfBuffer = await this.generatePdfFromTemplate(template, documentData, userId);

    // Define the storage path for the PDF according to the requirements
    const year = new Date().getFullYear().toString();
    const month = String(new Date().getMonth() + 1).padStart(2, '0'); // Month is 0-indexed

    let folderPath: string;
    let fileName: string;

    // For inventory documents, use INV-{year}-{number} format as specified
    if (document.type === 'inventory') {
      // Get the count of existing inventory documents for this month to generate the sequence number
      // This is a simplified implementation - in reality, you'd track document numbering in the database
      const documentSequence = documentId.toString().padStart(5, '0'); // Use document ID as sequence
      fileName = `INV-${year}-${documentSequence}.pdf`;
      folderPath = path.join(process.cwd(), 'storage', 'inventory', year, month);
    } else {
      // For other document types, use the original format
      fileName = `${document.type.toUpperCase()}-${year}-${documentId.toString().padStart(5, '0')}.pdf`;
      folderPath = path.join(process.cwd(), 'storage', 'documents', year, month);
    }

    // Ensure directory exists
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }

    const filePath = path.join(folderPath, fileName);

    // Write the PDF buffer to file
    fs.writeFileSync(filePath, pdfBuffer);

    return filePath;
  }

/**
   * Generates a PDF buffer from the template and document data
   * This is a simplified implementation using a mock PDF generation
   * In a real implementation, this would use pdfmake or pdfkit
   */
  private async generatePdfFromTemplate(template: TemplateDocument, documentData: any, userId?: number): Promise<Buffer> {
    // In a real implementation, we would parse the templateContent
    // and generate a PDF using a library like pdfmake
    // For this demo, I'll create a simple text representation

    // This is a placeholder implementation
    // A real one would use pdfmake like:
    /*
    import * as pdfMake from 'pdfmake';

    const dd = {
      content: [
        { text: `Document ${documentData.id}`, style: 'header' },
        // ... rest of the document structure
      ],
      styles: {
        header: { fontSize: 18, bold: true }
      }
    };

    return pdfMake.createPdf(dd).getBuffer();
    */

    // For now, create a mock buffer with document information
    // Add user signature information extracted from JWT
    const content = `
Document Type: ${documentData.type}
Document ID: ${documentData.id}
Status: ${documentData.status}
Created At: ${documentData.createdAt}
Items Count: ${documentData.items.length}

Items:
${documentData.items.map(item =>
  `- ${item.productName} (${item.productSku}): Expected ${item.quantityExpected}, Actual ${item.quantityActual}`
).join('\n')}

---
Generated by User ID: ${userId || 'N/A'}
Timestamp: ${new Date().toISOString()}
    `.trim();

    return Buffer.from(content, 'utf-8');
  }

  /**
   * Validates if a template is properly formatted for PDF generation
   */
  async validateTemplate(template: TemplateDocument): Promise<boolean> {
    // Basic validation - check if the template has content
    return Boolean(template.templateContent && template.isActive);
  }
}