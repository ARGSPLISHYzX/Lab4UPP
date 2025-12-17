import { Controller, Get, Patch, Body, HttpCode, HttpStatus, UsePipes, ValidationPipe } from '@nestjs/common';
import { SettingsService } from '../../services/settings/settings.service';
import { IsNumber, IsNumberString, Min, Max, IsOptional } from 'class-validator';

class UpdateSettingsDto {
  @IsNumberString()
  @IsOptional()
  @Min(0)
  @Max(1)
  inventory_tolerance?: string;

  @IsNumberString()
  @IsOptional()
  @Min(0)
  low_stock_threshold?: string;
}

@Controller('api/settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getSettings(): Promise<any> {
    const inventoryTolerance = await this.settingsService.getInventoryTolerance();
    const lowStockThreshold = await this.settingsService.getLowStockThreshold();
    
    return {
      inventory_tolerance: inventoryTolerance,
      low_stock_threshold: lowStockThreshold,
    };
  }

  @Patch()
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async updateSettings(@Body() dto: UpdateSettingsDto): Promise<any> {
    if (dto.inventory_tolerance !== undefined) {
      const tolerance = parseFloat(dto.inventory_tolerance);
      if (!isNaN(tolerance)) {
        await this.settingsService.setInventoryTolerance(tolerance);
      }
    }

    if (dto.low_stock_threshold !== undefined) {
      const threshold = parseInt(dto.low_stock_threshold, 10);
      if (!isNaN(threshold)) {
        await this.settingsService.setLowStockThreshold(threshold);
      }
    }

    // Return updated settings
    const inventoryTolerance = await this.settingsService.getInventoryTolerance();
    const lowStockThreshold = await this.settingsService.getLowStockThreshold();
    
    return {
      inventory_tolerance: inventoryTolerance,
      low_stock_threshold: lowStockThreshold,
    };
  }
}