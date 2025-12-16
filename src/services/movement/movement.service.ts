import { Injectable, BadRequestException } from '@nestjs/common';
import { Repository, DataSource } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Batch } from '../../entities/Batch';
import { Location } from '../../entities/Location';
import { LocationHistory } from '../../entities/location/LocationHistory';
import { CreateMovementDto } from '../../dto/create-movement.dto';

@Injectable()
export class MovementService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Location)
    private locationRepository: Repository<Location>,
    @InjectRepository(LocationHistory)
    private locationHistoryRepository: Repository<LocationHistory>,
    private dataSource: DataSource,
  ) {}

  async createMovement(createMovementDto: CreateMovementDto): Promise<LocationHistory> {
    return await this.dataSource.transaction(async (transactionalEntityManager) => {
      // Verify that the batch exists
      const batch = await transactionalEntityManager.findOne(Batch, {
        where: { id: createMovementDto.batchId },
      });
      
      if (!batch) {
        throw new BadRequestException(`Batch with ID ${createMovementDto.batchId} does not exist`);
      }

      // Verify that the from location exists
      const fromLocation = await transactionalEntityManager.findOne(Location, {
        where: { id: createMovementDto.fromLocationId },
      });
      
      if (!fromLocation) {
        throw new BadRequestException(`From location with ID ${createMovementDto.fromLocationId} does not exist`);
      }

      // Verify that the to location exists
      const toLocation = await transactionalEntityManager.findOne(Location, {
        where: { id: createMovementDto.toLocationId },
      });
      
      if (!toLocation) {
        throw new BadRequestException(`To location with ID ${createMovementDto.toLocationId} does not exist`);
      }

      // Update the batch's current location
      batch.locationId = createMovementDto.toLocationId;
      await transactionalEntityManager.save(batch);

      // Create a location history record
      const locationHistory = new LocationHistory();
      locationHistory.batchId = createMovementDto.batchId;
      locationHistory.fromLocationId = createMovementDto.fromLocationId;
      locationHistory.toLocationId = createMovementDto.toLocationId;
      
      return await transactionalEntityManager.save(locationHistory);
    });
  }
}