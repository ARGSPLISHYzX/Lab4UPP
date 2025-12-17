import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Setting } from '../entities/Setting';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Setting)
    private settingsRepository: Repository<Setting>,
  ) {}

  /**
   * Gets a setting value by its key
   * @param key The key of the setting to retrieve
   * @returns The value of the setting or null if not found
   */
  async getSetting(key: string): Promise<string | null> {
    const setting = await this.settingsRepository.findOne({
      where: { key },
    });

    return setting?.value || null;
  }

  /**
   * Gets the inventory tolerance threshold from settings
   * @returns The tolerance threshold as a decimal (e.g., 0.05 for 5%), defaults to 0.05 if not set
   */
  async getInventoryTolerance(): Promise<number> {
    const toleranceStr = await this.getSetting('inventory_tolerance');
    
    if (toleranceStr) {
      const tolerance = parseFloat(toleranceStr);
      if (!isNaN(tolerance)) {
        return tolerance;
      }
    }
    
    // Default to 5% (0.05) if not set or invalid
    return 0.05;
  }

  /**
   * Gets the low stock threshold from settings
   * @returns The low stock threshold as an integer, defaults to 10 if not set
   */
  async getLowStockThreshold(): Promise<number> {
    const thresholdStr = await this.getSetting('low_stock_threshold');

    if (thresholdStr) {
      const threshold = parseInt(thresholdStr, 10);
      if (!isNaN(threshold)) {
        return threshold;
      }
    }

    // Default to 10 if not set or invalid
    return 10;
  }

  /**
   * Sets a setting value
   * @param key The key of the setting
   * @param value The value to set
   */
  async setSetting(key: string, value: string): Promise<void> {
    await this.settingsRepository.upsert(
      { key, value },
      ['key']
    );
  }

  /**
   * Sets the inventory tolerance threshold
   * @param tolerance The tolerance threshold (e.g., 0.05 for 5%)
   */
  async setInventoryTolerance(tolerance: number): Promise<void> {
    await this.setSetting('inventory_tolerance', tolerance.toString());
  }

  /**
   * Sets the low stock threshold
   * @param threshold The low stock threshold value
   */
  async setLowStockThreshold(threshold: number): Promise<void> {
    await this.setSetting('low_stock_threshold', threshold.toString());
  }
}