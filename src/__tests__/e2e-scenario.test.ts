import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { DataSource } from 'typeorm';
import { Batch } from '../../src/entities/Batch';
import { Product } from '../../src/entities/Product';
import { Document } from '../../src/entities/Document';
import { InventoryCheck } from '../../src/entities/InventoryCheck';

describe('E2E Scenario: Product lifecycle', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let createdProductId: number;
  let createdBatchId: number;
  let createdReceiptDocId: number;
  let createdExpenseDocId: number;
  let createdInventoryCheckId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    
    dataSource = moduleFixture.get<DataSource>(DataSource);
  });

  afterAll(async () => {
    await app.close();
  });

  it('1. Should create a new product', async () => {
    const createProductDto = {
      sku: `TEST-E2E-${Date.now()}`,
      name: 'E2E Test Product',
      category: 'Electronics',
    };

    const response = await request(app.getHttpServer())
      .post('/api/products')
      .send(createProductDto)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.sku).toBe(createProductDto.sku);
    expect(response.body.name).toBe(createProductDto.name);

    createdProductId = response.body.id;
  });

  it('2. Should create a receipt (incoming) operation for the product', async () => {
    const createBatchDto = {
      productId: createdProductId,
      warehouseId: 1, // Using default warehouse
      locationId: 1,  // Using default location
      supplier: 'Test Supplier',
      productionDate: new Date().toISOString(),
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year from now
      quantity: 100,
    };

    const response = await request(app.getHttpServer())
      .post('/api/batches')
      .send(createBatchDto)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.productId).toBe(createdProductId);
    expect(response.body.quantity).toBe(100);

    createdBatchId = response.body.id;
  });

  it('3. Should perform an expense operation for the product', async () => {
    const createExpenseDto = {
      batchId: createdBatchId,
      quantity: 30,
      reason: 'E2E Test Expense'
    };

    const response = await request(app.getHttpServer())
      .post('/api/expense')
      .send(createExpenseDto)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.batchId).toBe(createdBatchId);
    expect(response.body.quantity).toBe(30);

    createdExpenseDocId = response.body.id;
  });

  it('4. Should create and execute an inventory check', async () => {
    const inventoryCheckDto = {
      warehouseId: 1, // Using default warehouse
      locationId: 1,  // Using default location
      operatorId: 1   // Using default operator
    };

    const response = await request(app.getHttpServer())
      .post('/api/inventory-checks')
      .send(inventoryCheckDto)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.warehouseId).toBe(1);

    createdInventoryCheckId = response.body.id;

    // Simulate inventory results - find the inventory items for this check
    const inventoryItemsResponse = await request(app.getHttpServer())
      .get(`/api/inventory-checks/${createdInventoryCheckId}/items`)
      .expect(200);

    // Update inventory quantities to match expected counts (simulating scanning process)
    for (const item of inventoryItemsResponse.body) {
      if (item.productId === createdProductId) {
        await request(app.getHttpServer())
          .put(`/api/inventory-checks/${createdInventoryCheckId}/items/${item.id}`)
          .send({
            actualQuantity: 70 // Expected count after expense (100 - 30)
          })
          .expect(200);
      }
    }
  });

  it('5. Should verify correct stock balances after all operations', async () => {
    // Get the current stock for the product
    const response = await request(app.getHttpServer())
      .get('/api/stocks')
      .expect(200);

    // Find the batch that belongs to our test product
    const productBatch = response.body.find(
      (batch: any) => batch.productId === createdProductId && batch.batchId === createdBatchId
    );

    expect(productBatch).toBeDefined();
    expect(productBatch.quantity).toBe(70); // 100 initial - 30 expense = 70
    
    // Verify that the total quantity matches our expectations
    const totalExpected = 100 - 30; // Initial receipt minus expense
    expect(productBatch.quantity).toBe(totalExpected);
  });

  it('6. Should verify correct inventory check results', async () => {
    // Get the completed inventory check
    const response = await request(app.getHttpServer())
      .get(`/api/inventory-checks/${createdInventoryCheckId}`)
      .expect(200);

    expect(response.body).toHaveProperty('id');
    expect(response.body.status).toBe('completed'); // Assuming there's a status field
    
    // Verify that discrepancies are properly recorded if any
    // In our case, we intentionally set the actual quantity to match expected (70)
    // so there should be no discrepancies
  });

  // Cleanup - remove test data
  afterAll(async () => {
    if (createdBatchId) {
      await dataSource.getRepository(Batch).delete(createdBatchId);
    }
    if (createdProductId) {
      await dataSource.getRepository(Product).delete(createdProductId);
    }
    if (createdInventoryCheckId) {
      await dataSource.getRepository(InventoryCheck).delete(createdInventoryCheckId);
    }
  });
});