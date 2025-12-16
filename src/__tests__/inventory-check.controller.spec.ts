import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryCheckController } from '../controllers/inventory/inventory-check.controller';
import { InventoryCheck } from '../../entities/InventoryCheck';
import { InventoryItem } from '../../entities/InventoryItem';

// Mock repository
const mockInventoryCheckRepository = {
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn(),
};

const mockInventoryItemRepository = {
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn(),
};

describe('InventoryCheckController', () => {
  let controller: InventoryCheckController;
  let inventoryCheckRepository: Repository<InventoryCheck>;
  let inventoryItemRepository: Repository<InventoryItem>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InventoryCheckController],
      providers: [
        {
          provide: getRepositoryToken(InventoryCheck),
          useValue: mockInventoryCheckRepository,
        },
        {
          provide: getRepositoryToken(InventoryItem),
          useValue: mockInventoryItemRepository,
        },
      ],
    }).compile();

    controller = module.get<InventoryCheckController>(InventoryCheckController);
    inventoryCheckRepository = module.get<Repository<InventoryCheck>>(getRepositoryToken(InventoryCheck));
    inventoryItemRepository = module.get<Repository<InventoryItem>>(getRepositoryToken(InventoryItem));
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createInventoryCheck', () => {
    it('should create a new inventory check', async () => {
      const warehouseId = 1;
      const startedBy = 123;
      const expectedResult = { id: 1 };

      jest.spyOn(inventoryCheckRepository, 'save').mockResolvedValue({
        id: 1,
        warehouseId,
        startedBy,
        status: 'in_progress',
        createdAt: new Date(),
      } as any);

      const result = await controller.createInventoryCheck(warehouseId, startedBy);
      
      expect(result).toEqual(expectedResult);
      expect(inventoryCheckRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          warehouseId,
          startedBy,
          status: 'in_progress',
        }),
      );
    });

    it('should handle errors during inventory check creation', async () => {
      const warehouseId = 1;
      const startedBy = 123;

      jest.spyOn(inventoryCheckRepository, 'save').mockRejectedValue(new Error('Database error'));

      await expect(controller.createInventoryCheck(warehouseId, startedBy))
        .rejects.toThrow('Database error');
    });
  });

  describe('getInventoryItems', () => {
    it('should return inventory items for a specific check and location', async () => {
      const inventoryCheckId = 1;
      const locationCode = 'A-01';
      const mockItems = [
        {
          id: 1,
          inventoryId: inventoryCheckId,
          productId: 101,
          locationId: 5,
          quantitySystem: 10,
          quantityActual: 8,
        }
      ] as any;

      jest.spyOn(inventoryItemRepository, 'find').mockResolvedValue(mockItems);

      const result = await controller.getInventoryItems(inventoryCheckId, locationCode);
      
      expect(result).toEqual(mockItems);
      expect(inventoryItemRepository.find).toHaveBeenCalledWith({
        where: {
          inventoryId: inventoryCheckId,
        },
        relations: ['product', 'location'],
      });
    });

    it('should handle errors when fetching inventory items', async () => {
      const inventoryCheckId = 1;
      const locationCode = 'A-01';

      jest.spyOn(inventoryItemRepository, 'find').mockRejectedValue(new Error('Database error'));

      await expect(controller.getInventoryItems(inventoryCheckId, locationCode))
        .rejects.toThrow('Database error');
    });
  });
});