import { Test, TestingModule } from '@nestjs/testing';
import { ProductBatchController } from '../controllers/ProductBatchController';
import { ProductService, BatchService } from '../controllers/ProductBatchController';
import { Product } from '../entities/Product';
import { Batch } from '../entities/Batch';
import { CreateBatchDto } from '../dto/batch.dto';

describe('ProductBatchController', () => {
  let controller: ProductBatchController;
  let productService: ProductService;
  let batchService: BatchService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductBatchController],
    }).compile();

    controller = module.get<ProductBatchController>(ProductBatchController);
    productService = new ProductService();
    batchService = new BatchService();
  });

  describe('getAllProducts', () => {
    it('should return an array of products', async () => {
      const result = await controller.getAllProducts();
      expect(result).toBeInstanceOf(Array);
    });
  });

  describe('createBatch', () => {
    it('should create a new batch with valid data', async () => {
      const createBatchDto: CreateBatchDto = {
        productId: 1,
        warehouseId: 1,
        locationId: 1,
        supplier: 'Test Supplier',
        productionDate: '2023-01-01',
        expiryDate: '2024-01-01',
        quantity: 100,
      };

      const result = await controller.createBatch(createBatchDto);
      expect(result).toBeInstanceOf(Batch);
      expect(result.productId).toBe(1);
      expect(result.quantity).toBe(100);
    });
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});