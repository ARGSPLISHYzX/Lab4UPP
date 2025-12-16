import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InventoryCheck, InventoryCheckStatus } from '../../entities/InventoryCheck';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Controller('api/inventory-checks')
export class InventoryCheckController {
  constructor(
    @InjectRepository(InventoryCheck)
    private inventoryCheckRepository: Repository<InventoryCheck>,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt')) // Requires authentication
  @HttpCode(HttpStatus.CREATED)
  async createInventoryCheck(
    @Body('warehouseId') warehouseId: number,
    @Body('startedBy') startedBy: number, // This would normally come from JWT
  ): Promise<{ id: number }> {
    // In a real implementation, startedBy would come from the authenticated user's JWT
    // For now, we'll use the value passed in the request body
    const inventoryCheck = new InventoryCheck();
    inventoryCheck.warehouseId = warehouseId;
    inventoryCheck.startedBy = startedBy;
    inventoryCheck.status = InventoryCheckStatus.InProgress;

    const savedCheck = await this.inventoryCheckRepository.save(inventoryCheck);

    return { id: savedCheck.id };
  }
}