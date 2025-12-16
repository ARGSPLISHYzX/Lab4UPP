import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { Warehouse } from '../entities/Warehouse';
import { Location } from '../entities/Location';

// Mock service for demonstration - now exported for testing
export class WarehouseService {
  async findAll(): Promise<Warehouse[]> {
    // In a real implementation, this would query the database
    return [];
  }
}

export class LocationService {
  async findAll(): Promise<Location[]> {
    // In a real implementation, this would query the database
    return [];
  }
}

@Controller('api/warehouse-structure')
export class WarehouseStructureController {
  private warehouseService = new WarehouseService();
  private locationService = new LocationService();

  @Get('/warehouses')
  @HttpCode(HttpStatus.OK)
  async getAllWarehouses(): Promise<Warehouse[]> {
    return this.warehouseService.findAll();
  }

  @Get('/locations')
  @HttpCode(HttpStatus.OK)
  async getAllLocations(): Promise<Location[]> {
    return this.locationService.findAll();
  }
}