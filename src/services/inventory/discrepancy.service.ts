import { Injectable } from '@nestjs/common';

export interface DiscrepancyResult {
  expectedQuantity: number;
  actualQuantity: number;
  difference: number;
  variancePercentage: number;
  isMatch: boolean;
  status: 'exact_match' | 'over_received' | 'under_received' | 'zero_expected';
}

@Injectable()
export class DiscrepancyService {
  /**
   * Calculates the discrepancy between expected and actual quantities
   * @param expected Expected quantity from inventory records
   * @param actual Actual quantity counted during inventory
   * @returns DiscrepancyResult object with calculated values
   */
  calculateDiscrepancy(expected: number, actual: number): DiscrepancyResult {
    const difference = actual - expected;
    const variancePercentage = expected !== 0 ? Math.abs(difference) / expected * 100 : Infinity;
    
    let status: DiscrepancyResult['status'] = 'exact_match';
    if (expected === 0 && actual > 0) {
      status = 'over_received'; // Found items that weren't expected
    } else if (actual > expected) {
      status = 'over_received'; // More items than expected
    } else if (actual < expected) {
      status = 'under_received'; // Fewer items than expected
    } else if (expected === 0) {
      status = 'zero_expected'; // Expected zero but got zero (exact match)
    }

    return {
      expectedQuantity: expected,
      actualQuantity: actual,
      difference,
      variancePercentage: isFinite(variancePercentage) ? variancePercentage : 100, // Set to 100% if expected is 0
      isMatch: expected === actual,
      status,
    };
  }

  /**
   * Checks if discrepancy exceeds tolerance threshold
   * @param discrepancy The discrepancy result from calculateDiscrepancy
   * @param toleranceThreshold The tolerance threshold (e.g., 0.05 for 5%)
   * @returns True if discrepancy exceeds threshold
   */
  isDiscrepancyAboveTolerance(discrepancy: DiscrepancyResult, toleranceThreshold: number): boolean {
    // If expected quantity is 0 and actual is not 0, consider it a significant discrepancy
    if (discrepancy.expectedQuantity === 0 && discrepancy.actualQuantity > 0) {
      return true; // Any positive actual quantity when expecting zero is a major discrepancy
    }
    
    // For cases where both are 0, no discrepancy exists
    if (discrepancy.expectedQuantity === 0 && discrepancy.actualQuantity === 0) {
      return false;
    }
    
    return discrepancy.variancePercentage > (toleranceThreshold * 100);
  }
}