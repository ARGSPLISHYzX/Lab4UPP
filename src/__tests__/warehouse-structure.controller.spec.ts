import { Test, TestingModule } from '@nestjs/testing';
import { WarehouseStructureController } from '../controllers/WarehouseStructureController';
import { WarehouseService, LocationService } from '../controllers/WarehouseStructureController';
import { Warehouse } from '../entities/Warehouse';
import { Location } from '../entities/Location';

describe('WarehouseStructureController', () => {
  let controller: WarehouseStructureController;
  let warehouseService: WarehouseService;
  let locationService: LocationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WarehouseStructureController],
    }).compile();

    controller = module.get<WarehouseStructureController>(WarehouseStructureController);
    warehouseService = new WarehouseService();
    locationService = new LocationService();
  });

  describe('getAllWarehouses', () => {
    it('should return an array of warehouses', async () => {
      const result = await controller.getAllWarehouses();
      expect(result).toBeInstanceOf(Array);
    });
  });

  describe('getAllLocations', () => {
    it('should return an array of locations', async () => {
      const result = await controller.getAllLocations();
      expect(result).toBeInstanceOf(Array);
    });
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});