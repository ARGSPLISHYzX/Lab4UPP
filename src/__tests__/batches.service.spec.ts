import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { BadRequestException } from '@nestjs/common';
import { BatchesController } from '../controllers/batches/batches.controller';
import { BatchService } from '../services/batch/batch.service';
import { Batch } from '../entities/Batch';
import { Product } from '../entities/Product';
import { Warehouse } from '../entities/Warehouse';
import { Location } from '../entities/Location';
import { SerialNumber } from '../entities/SerialNumber';
import { CreateBatchDto } from '../dto/create-batch.dto';

// Mock repositories
const mockBatchRepository = {
  save: jest.fn(),
};

const mockProductRepository = {
  findOne: jest.fn(),
};

const mockWarehouseRepository = {
  findOne: jest.fn(),
};

const mockLocationRepository = {
  findOne: jest.fn(),
};

const mockSerialNumberRepository = {
  save: jest.fn(),
};

const mockDataSource = {
  transaction: jest.fn(),
};

describe('BatchesController', () => {
  let controller: BatchesController;
  let service: BatchService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BatchesController],
      providers: [
        BatchService,
        {
          provide: getRepositoryToken(Batch),
          useValue: mockBatchRepository,
        },
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductRepository,
        },
        {
          provide: getRepositoryToken(Warehouse),
          useValue: mockWarehouseRepository,
        },
        {
          provide: getRepositoryToken(Location),
          useValue: mockLocationRepository,
        },
        {
          provide: getRepositoryToken(SerialNumber),
          useValue: mockSerialNumberRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    controller = module.get<BatchesController>(BatchesController);
    service = module.get<BatchService>(BatchService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

describe('BatchService', () => {
  let service: BatchService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BatchService,
        {
          provide: getRepositoryToken(Batch),
          useValue: mockBatchRepository,
        },
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductRepository,
        },
        {
          provide: getRepositoryToken(Warehouse),
          useValue: mockWarehouseRepository,
        },
        {
          provide: getRepositoryToken(Location),
          useValue: mockLocationRepository,
        },
        {
          provide: getRepositoryToken(SerialNumber),
          useValue: mockSerialNumberRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    service = module.get<BatchService>(BatchService);
  });

  describe('createBatch', () => {
    it('should successfully create a batch with valid data', async () => {
      const createBatchDto: CreateBatchDto = {
        productId: 1,
        warehouseId: 1,
        locationId: 1,
        supplier: 'Test Supplier',
        productionDate: '2023-01-01',
        expiryDate: '2024-01-01',
        quantity: 100,
      };

      const mockProduct = { id: 1 } as Product;
      const mockWarehouse = { id: 1 } as Warehouse;
      const mockLocation = { id: 1 } as Location;
      const mockBatch = { id: 1, ...createBatchDto } as Batch;

      mockProductRepository.findOne.mockResolvedValue(mockProduct);
      mockWarehouseRepository.findOne.mockResolvedValue(mockWarehouse);
      mockLocationRepository.findOne.mockResolvedValue(mockLocation);
      mockDataSource.transaction.mockImplementation(async (callback) => {
        return callback({
          findOne: (entity) => {
            if (entity === Product) return mockProduct;
            if (entity === Warehouse) return mockWarehouse;
            if (entity === Location) return mockLocation;
            return null;
          },
          save: jest.fn().mockImplementation((entity) => {
            if (entity instanceof Batch) {
              return Promise.resolve({ ...mockBatch, id: 1 });
            } else if (Array.isArray(entity) && entity[0] instanceof SerialNumber) {
              return Promise.resolve(entity);
            }
            return Promise.resolve(entity);
          }),
        });
      });

      const result = await service.createBatch(createBatchDto);
      expect(result).toBeDefined();
      expect(result.productId).toBe(1);
    });

    it('should throw BadRequestException if product does not exist', async () => {
      const createBatchDto: CreateBatchDto = {
        productId: 999, // Non-existent product
        warehouseId: 1,
        locationId: 1,
        supplier: 'Test Supplier',
        productionDate: '2023-01-01',
        expiryDate: '2024-01-01',
        quantity: 100,
      };

      mockProductRepository.findOne.mockResolvedValue(null);
      mockDataSource.transaction.mockImplementation(async (callback) => {
        return callback({
          findOne: (entity) => {
            if (entity === Product) return null;
            return null;
          },
        });
      });

      await expect(service.createBatch(createBatchDto)).rejects.toThrow(BadRequestException);
      await expect(service.createBatch(createBatchDto)).rejects.toThrow(`Product with ID ${createBatchDto.productId} does not exist`);
    });

    it('should throw BadRequestException if warehouse does not exist', async () => {
      const createBatchDto: CreateBatchDto = {
        productId: 1,
        warehouseId: 999, // Non-existent warehouse
        locationId: 1,
        supplier: 'Test Supplier',
        productionDate: '2023-01-01',
        expiryDate: '2024-01-01',
        quantity: 100,
      };

      const mockProduct = { id: 1 } as Product;

      mockProductRepository.findOne.mockResolvedValue(mockProduct);
      mockWarehouseRepository.findOne.mockResolvedValue(null);
      mockDataSource.transaction.mockImplementation(async (callback) => {
        return callback({
          findOne: (entity) => {
            if (entity === Product) return mockProduct;
            if (entity === Warehouse) return null;
            if (entity === Location) return { id: 1 } as Location;
            return null;
          },
        });
      });

      await expect(service.createBatch(createBatchDto)).rejects.toThrow(BadRequestException);
      await expect(service.createBatch(createBatchDto)).rejects.toThrow(`Warehouse with ID ${createBatchDto.warehouseId} does not exist`);
    });

    it('should create serial numbers if provided', async () => {
      const createBatchDto: CreateBatchDto = {
        productId: 1,
        warehouseId: 1,
        locationId: 1,
        supplier: 'Test Supplier',
        productionDate: '2023-01-01',
        expiryDate: '2024-01-01',
        quantity: 100,
        serialNumbers: ['SN001', 'SN002', 'SN003'],
      };

      const mockProduct = { id: 1 } as Product;
      const mockWarehouse = { id: 1 } as Warehouse;
      const mockLocation = { id: 1 } as Location;
      const mockBatch = { id: 1, ...createBatchDto } as Batch;

      mockProductRepository.findOne.mockResolvedValue(mockProduct);
      mockWarehouseRepository.findOne.mockResolvedValue(mockWarehouse);
      mockLocationRepository.findOne.mockResolvedValue(mockLocation);
      mockDataSource.transaction.mockImplementation(async (callback) => {
        return callback({
          findOne: (entity) => {
            if (entity === Product) return mockProduct;
            if (entity === Warehouse) return mockWarehouse;
            if (entity === Location) return mockLocation;
            return null;
          },
          save: jest.fn()
            .mockImplementationOnce((entity) => {
              if (entity instanceof Batch) {
                return Promise.resolve({ ...mockBatch, id: 1 });
              }
              return Promise.resolve(entity);
            })
            .mockImplementation((entities) => {
              if (Array.isArray(entities)) {
                return Promise.resolve(entities);
              }
              return Promise.resolve(entities);
            }),
        });
      });

      const result = await service.createBatch(createBatchDto);
      expect(result).toBeDefined();
      expect(result.productId).toBe(1);
    });
  });
});