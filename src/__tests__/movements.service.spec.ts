import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { BadRequestException } from '@nestjs/common';
import { MovementsController } from '../controllers/movements/movements.controller';
import { MovementService } from '../services/movement/movement.service';
import { Batch } from '../entities/Batch';
import { Location } from '../entities/Location';
import { LocationHistory } from '../entities/location/LocationHistory';
import { CreateMovementDto } from '../dto/create-movement.dto';

// Mock repositories
const mockBatchRepository = {
  findOne: jest.fn(),
  save: jest.fn(),
};

const mockLocationRepository = {
  findOne: jest.fn(),
};

const mockLocationHistoryRepository = {
  save: jest.fn(),
};

const mockDataSource = {
  transaction: jest.fn(),
};

describe('MovementsController', () => {
  let controller: MovementsController;
  let service: MovementService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MovementsController],
      providers: [
        MovementService,
        {
          provide: getRepositoryToken(Batch),
          useValue: mockBatchRepository,
        },
        {
          provide: getRepositoryToken(Location),
          useValue: mockLocationRepository,
        },
        {
          provide: getRepositoryToken(LocationHistory),
          useValue: mockLocationHistoryRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    controller = module.get<MovementsController>(MovementsController);
    service = module.get<MovementService>(MovementService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

describe('MovementService', () => {
  let service: MovementService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MovementService,
        {
          provide: getRepositoryToken(Batch),
          useValue: mockBatchRepository,
        },
        {
          provide: getRepositoryToken(Location),
          useValue: mockLocationRepository,
        },
        {
          provide: getRepositoryToken(LocationHistory),
          useValue: mockLocationHistoryRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    service = module.get<MovementService>(MovementService);
  });

  describe('createMovement', () => {
    it('should successfully create a movement with valid data', async () => {
      const createMovementDto: CreateMovementDto = {
        batchId: 1,
        fromLocationId: 1,
        toLocationId: 2,
      };

      const mockBatch = { id: 1, locationId: 1 } as Batch;
      const mockFromLocation = { id: 1 } as Location;
      const mockToLocation = { id: 2 } as Location;
      const mockLocationHistory = { id: 1, ...createMovementDto } as LocationHistory;

      mockBatchRepository.findOne.mockResolvedValueOnce(mockBatch);
      mockLocationRepository.findOne
        .mockResolvedValueOnce(mockFromLocation)
        .mockResolvedValueOnce(mockToLocation);
      
      mockDataSource.transaction.mockImplementation(async (callback) => {
        return callback({
          findOne: (entity) => {
            if (entity === Batch) return mockBatch;
            if (entity === Location) {
              // Simulate returning the correct location based on context
              return mockFromLocation; // For from location
            }
            return null;
          },
          save: jest.fn().mockImplementation((entity) => {
            if (entity instanceof Batch) {
              // Update the locationId when batch is saved
              entity.locationId = createMovementDto.toLocationId;
              return Promise.resolve(entity);
            } else if (entity instanceof LocationHistory) {
              return Promise.resolve({ ...mockLocationHistory, id: 1 });
            }
            return Promise.resolve(entity);
          }),
        });
      });

      const result = await service.createMovement(createMovementDto);
      expect(result).toBeDefined();
      expect(result.batchId).toBe(1);
    });

    it('should throw BadRequestException if batch does not exist', async () => {
      const createMovementDto: CreateMovementDto = {
        batchId: 999, // Non-existent batch
        fromLocationId: 1,
        toLocationId: 2,
      };

      mockBatchRepository.findOne.mockResolvedValueOnce(null);

      mockDataSource.transaction.mockImplementation(async (callback) => {
        return callback({
          findOne: (entity) => {
            if (entity === Batch) return null;
            return null;
          },
        });
      });

      await expect(service.createMovement(createMovementDto)).rejects.toThrow(BadRequestException);
      await expect(service.createMovement(createMovementDto)).rejects.toThrow(`Batch with ID ${createMovementDto.batchId} does not exist`);
    });

    it('should throw BadRequestException if from location does not exist', async () => {
      const createMovementDto: CreateMovementDto = {
        batchId: 1,
        fromLocationId: 999, // Non-existent location
        toLocationId: 2,
      };

      const mockBatch = { id: 1 } as Batch;

      mockBatchRepository.findOne.mockResolvedValueOnce(mockBatch);
      mockLocationRepository.findOne.mockResolvedValueOnce(null); // fromLocation not found

      mockDataSource.transaction.mockImplementation(async (callback) => {
        return callback({
          findOne: (entity) => {
            if (entity === Batch) return mockBatch;
            if (entity === Location) return null; // fromLocation not found
            return null;
          },
        });
      });

      await expect(service.createMovement(createMovementDto)).rejects.toThrow(BadRequestException);
      await expect(service.createMovement(createMovementDto)).rejects.toThrow(`From location with ID ${createMovementDto.fromLocationId} does not exist`);
    });

    it('should throw BadRequestException if to location does not exist', async () => {
      const createMovementDto: CreateMovementDto = {
        batchId: 1,
        fromLocationId: 1,
        toLocationId: 999, // Non-existent location
      };

      const mockBatch = { id: 1 } as Batch;
      const mockFromLocation = { id: 1 } as Location;

      mockBatchRepository.findOne.mockResolvedValueOnce(mockBatch);
      mockLocationRepository.findOne
        .mockResolvedValueOnce(mockFromLocation) // fromLocation exists
        .mockResolvedValueOnce(null); // toLocation doesn't exist

      mockDataSource.transaction.mockImplementation(async (callback) => {
        return callback({
          findOne: (entity) => {
            if (entity === Batch) return mockBatch;
            if (entity === Location) {
              // First call returns fromLocation, second returns null (toLocation doesn't exist)
              return mockFromLocation;
            }
            return null;
          },
        });
      });

      await expect(service.createMovement(createMovementDto)).rejects.toThrow(BadRequestException);
      await expect(service.createMovement(createMovementDto)).rejects.toThrow(`To location with ID ${createMovementDto.toLocationId} does not exist`);
    });
  });
});