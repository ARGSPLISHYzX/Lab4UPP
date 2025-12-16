import { Test, TestingModule } from '@nestjs/testing';
import { DiscrepancyService } from '../services/inventory/discrepancy.service';

describe('DiscrepancyService', () => {
  let service: DiscrepancyService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DiscrepancyService],
    }).compile();

    service = module.get<DiscrepancyService>(DiscrepancyService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculateDiscrepancy', () => {
    it('should return exact match when expected equals actual', () => {
      const result = service.calculateDiscrepancy(10, 10);
      
      expect(result.expectedQuantity).toBe(10);
      expect(result.actualQuantity).toBe(10);
      expect(result.difference).toBe(0);
      expect(result.variancePercentage).toBe(0);
      expect(result.isMatch).toBe(true);
      expect(result.status).toBe('exact_match');
    });

    it('should calculate normal case with actual higher than expected', () => {
      const result = service.calculateDiscrepancy(10, 15); // 50% increase
      
      expect(result.expectedQuantity).toBe(10);
      expect(result.actualQuantity).toBe(15);
      expect(result.difference).toBe(5); // actual - expected
      expect(result.variancePercentage).toBeCloseTo(50, 1); // 50% difference
      expect(result.isMatch).toBe(false);
      expect(result.status).toBe('over_received');
    });

    it('should calculate normal case with actual lower than expected', () => {
      const result = service.calculateDiscrepancy(20, 15); // 25% decrease
      
      expect(result.expectedQuantity).toBe(20);
      expect(result.actualQuantity).toBe(15);
      expect(result.difference).toBe(-5); // actual - expected
      expect(result.variancePercentage).toBeCloseTo(25, 1); // 25% difference
      expect(result.isMatch).toBe(false);
      expect(result.status).toBe('under_received');
    });

    it('should calculate 100% discrepancy when expected is 0 but actual is positive', () => {
      const result = service.calculateDiscrepancy(0, 10);
      
      expect(result.expectedQuantity).toBe(0);
      expect(result.actualQuantity).toBe(10);
      expect(result.difference).toBe(10); // actual - expected
      expect(result.variancePercentage).toBe(100); // According to our implementation, when expected is 0, we set to 100%
      expect(result.isMatch).toBe(false);
      expect(result.status).toBe('over_received');
    });

    it('should calculate 100% discrepancy when both are 0 (exact match)', () => {
      const result = service.calculateDiscrepancy(0, 0);
      
      expect(result.expectedQuantity).toBe(0);
      expect(result.actualQuantity).toBe(0);
      expect(result.difference).toBe(0); // actual - expected
      expect(result.variancePercentage).toBe(100); // According to our implementation, when expected is 0, we set to 100%
      expect(result.isMatch).toBe(true); // Even though percentage is 100, it's still an exact match
      expect(result.status).toBe('zero_expected');
    });
  });

  describe('isDiscrepancyAboveTolerance', () => {
    it('should return false when discrepancy is below tolerance', () => {
      const discrepancyResult = {
        expectedQuantity: 100,
        actualQuantity: 105, // 5% difference
        difference: 5,
        variancePercentage: 5,
        isMatch: false,
        status: 'over_received' as const,
      };
      
      const result = service.isDiscrepancyAboveTolerance(discrepancyResult, 0.10); // 10% tolerance
      
      expect(result).toBe(false); // 5% is less than 10% tolerance
    });

    it('should return true when discrepancy exceeds tolerance', () => {
      const discrepancyResult = {
        expectedQuantity: 100,
        actualQuantity: 115, // 15% difference
        difference: 15,
        variancePercentage: 15,
        isMatch: false,
        status: 'over_received' as const,
      };
      
      const result = service.isDiscrepancyAboveTolerance(discrepancyResult, 0.10); // 10% tolerance
      
      expect(result).toBe(true); // 15% is more than 10% tolerance
    });

    it('should return true when expected is 0 and actual is positive', () => {
      const discrepancyResult = {
        expectedQuantity: 0,
        actualQuantity: 5, // Any positive actual when expected 0 is significant
        difference: 5,
        variancePercentage: 100,
        isMatch: false,
        status: 'over_received' as const,
      };
      
      const result = service.isDiscrepancyAboveTolerance(discrepancyResult, 0.05); // 5% tolerance
      
      expect(result).toBe(true); // Any positive actual when expecting 0 is considered a major discrepancy
    });

    it('should return false when both expected and actual are 0', () => {
      const discrepancyResult = {
        expectedQuantity: 0,
        actualQuantity: 0,
        difference: 0,
        variancePercentage: 100, // Per our implementation, this would be 100 when expected is 0
        isMatch: true,
        status: 'zero_expected' as const,
      };
      
      const result = service.isDiscrepancyAboveTolerance(discrepancyResult, 0.05); // 5% tolerance
      
      expect(result).toBe(false); // Both 0 means no discrepancy despite percentage being 100
    });
  });
});