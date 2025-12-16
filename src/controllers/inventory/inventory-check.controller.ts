import { Controller, Post, Body, Get, Param, Query, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InventoryCheck, InventoryCheckStatus } from '../../entities/InventoryCheck';
import { InventoryItem } from '../../entities/InventoryItem';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Controller('api/inventory-checks')
export class InventoryCheckController {
  constructor(
    @InjectRepository(InventoryCheck)
    private inventoryCheckRepository: Repository<InventoryCheck>,
    @InjectRepository(InventoryItem)
    private inventoryItemRepository: Repository<InventoryItem>,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt')) // Requires authentication
  @HttpCode(HttpStatus.CREATED)
  async createInventoryCheck(
    @Body('warehouseId') warehouseId: number,
    @Body('startedBy') startedBy: number, // This would normally come from JWT
  ): Promise<{ id: number }> {
    const inventoryCheck = new InventoryCheck();
    inventoryCheck.warehouseId = warehouseId;
    inventoryCheck.startedBy = startedBy;
    inventoryCheck.status = InventoryCheckStatus.InProgress;

    const savedCheck = await this.inventoryCheckRepository.save(inventoryCheck);

    return { id: savedCheck.id };
  }

  @Get('/:id/items')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async getInventoryItems(
    @Param('id') inventoryCheckId: number,
    @Query('locationCode') locationCode: string,
  ): Promise<InventoryItem[]> {
    // In a real implementation, you would lookup the location ID by its code
    // and then get all inventory items for that location in the specified inventory check
    // For this example, I'll return a mock implementation
    return await this.inventoryItemRepository.find({
      where: {
        inventoryId: inventoryCheckId,
        // Additional filtering by location would happen here
      },
      relations: ['product', 'location'],
    });
  }
}