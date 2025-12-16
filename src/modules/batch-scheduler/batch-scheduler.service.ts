import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Repository } from 'typeorm';
import { Batch } from '../../entities/Batch';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class BatchSchedulerService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleCron() {
    console.log('Running daily expired batch update job...');
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of day for accurate comparison
    
    // Update all batches where expiry date is less than today and isExpired is false
    await this.batchRepository
      .createQueryBuilder()
      .update(Batch)
      .set({ isExpired: true })
      .where('expiryDate < :today AND isExpired = :isExpired', { 
        today: today, 
        isExpired: false 
      })
      .execute();

    // Update all batches where expiry date is greater than or equal to today and isExpired is true
    await this.batchRepository
      .createQueryBuilder()
      .update(Batch)
      .set({ isExpired: false })
      .where('expiryDate >= :today AND isExpired = :isExpired', { 
        today: today, 
        isExpired: true 
      })
      .execute();

    console.log('Daily expired batch update job completed');
  }
}