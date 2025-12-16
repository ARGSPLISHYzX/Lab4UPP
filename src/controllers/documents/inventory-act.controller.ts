import { Controller, Get, Param, HttpCode, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PdfGenerationService } from '../../services/pdf/pdf-generation.service';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { InventoryCheck } from '../../entities/InventoryCheck';

@Controller('api/inventory-acts')
export class InventoryActController {
  constructor(
    private readonly pdfGenerationService: PdfGenerationService,
    @InjectRepository(InventoryCheck)
    private inventoryCheckRepository: Repository<InventoryCheck>,
  ) {}

  @Get('/:id/generate-pdf')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async generateInventoryActPdf(
    @Param('id') inventoryCheckId: number,
    @Req() req, // This contains user information from JWT
  ): Promise<{ filePath: string }> {
    // Verify that the inventory check exists
    const inventoryCheck = await this.inventoryCheckRepository.findOne({
      where: { id: inventoryCheckId },
    });

    if (!inventoryCheck) {
      throw new Error(`Inventory check with ID ${inventoryCheckId} not found`);
    }

    // Generate the PDF, passing the user ID from the JWT
    const userId = req.user?.id; // Extract user ID from JWT
    const filePath = await this.pdfGenerationService.generatePdf(inventoryCheckId, userId);

    return { filePath };
  }
}