import { Injectable, BadRequestException } from '@nestjs/common';
import { Repository, DataSource } from 'typeorm';
import { Batch } from '../../entities/Batch';
import { Product } from '../../entities/Product';
import { Warehouse } from '../../entities/Warehouse';
import { Location } from '../../entities/Location';
import { SerialNumber } from '../../entities/SerialNumber';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateBatchDto } from '../../dto/create-batch.dto';

@Injectable()
export class BatchService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Warehouse)
    private warehouseRepository: Repository<Warehouse>,
    @InjectRepository(Location)
    private locationRepository: Repository<Location>,
    @InjectRepository(SerialNumber)
    private serialNumberRepository: Repository<SerialNumber>,
    private dataSource: DataSource,
  ) {}

  async createBatch(createBatchDto: CreateBatchDto): Promise<Batch> {
    return await this.dataSource.transaction(async (transactionalEntityManager) => {
      // Verify that the product exists
      const product = await transactionalEntityManager.findOne(Product, {
        where: { id: createBatchDto.productId },
      });
      
      if (!product) {
        throw new BadRequestException(`Product with ID ${createBatchDto.productId} does not exist`);
      }

      // Verify that the warehouse exists
      const warehouse = await transactionalEntityManager.findOne(Warehouse, {
        where: { id: createBatchDto.warehouseId },
      });
      
      if (!warehouse) {
        throw new BadRequestException(`Warehouse with ID ${createBatchDto.warehouseId} does not exist`);
      }

      // Verify that the location exists
      const location = await transactionalEntityManager.findOne(Location, {
        where: { id: createBatchDto.locationId },
      });
      
      if (!location) {
        throw new BadRequestException(`Location with ID ${createBatchDto.locationId} does not exist`);
      }

      // Create the batch
      const batch = new Batch();
      batch.productId = createBatchDto.productId;
      batch.warehouseId = createBatchDto.warehouseId;
      batch.locationId = createBatchDto.locationId;
      batch.supplier = createBatchDto.supplier;
      batch.productionDate = new Date(createBatchDto.productionDate);
      batch.expiryDate = new Date(createBatchDto.expiryDate);
      batch.quantity = createBatchDto.quantity;

      const savedBatch = await transactionalEntityManager.save(batch);

      // If serial numbers are provided, create them
      if (createBatchDto.serialNumbers && createBatchDto.serialNumbers.length > 0) {
        const serialNumberEntities = createBatchDto.serialNumbers.map(sn => {
          const serialNumber = new SerialNumber();
          serialNumber.batchId = savedBatch.id;
          serialNumber.value = sn;
          return serialNumber;
        });

        await transactionalEntityManager.save(SerialNumber, serialNumberEntities);
      }

      return savedBatch;
    });
  }
}