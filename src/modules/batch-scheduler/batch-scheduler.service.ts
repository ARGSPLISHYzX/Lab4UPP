import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Repository } from 'typeorm';
import { Batch } from '../../entities/Batch';
import { InjectRepository } from '@nestjs/typeorm';
import { NotificationService } from '../../services/notification/notification.service';
import { User } from '../../entities/User';
import { Profile } from '../../entities/Profile';
import { StockAlertService } from '../../services/stock-alert/stock-alert.service';

@Injectable()
export class BatchSchedulerService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
    private notificationService: NotificationService,
    private stockAlertService: StockAlertService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleCron() {
    console.log('Running daily expired batch update job...');

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of day for accurate comparison

    // Find batches that expired today (were not expired yesterday but are expired today)
    const expiredBatches = await this.batchRepository
      .createQueryBuilder('batch')
      .leftJoinAndSelect('batch.product', 'product')
      .where('batch.expiryDate < :today AND batch.isExpired = :isExpired', {
        today: today,
        isExpired: false
      })
      .getMany();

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

    // Send notifications for expired batches
    if (expiredBatches.length > 0) {
      await this.sendExpiredBatchNotifications(expiredBatches);
    }

    console.log('Daily expired batch update job completed');
  }

  @Cron(CronExpression.EVERY_6_HOURS) // Check low stock every 6 hours
  async checkLowStock() {
    console.log('Running low stock check job...');
    await this.stockAlertService.checkLowStock();
    console.log('Low stock check job completed');
  }

  private async sendExpiredBatchNotifications(expiredBatches: Batch[]): Promise<void> {
    try {
      // Find users with 'warehouse' role who are responsible for warehouses that have expired batches
      const warehouseIds = [...new Set(expiredBatches.map(batch => batch.warehouseId))];

      // Find users who are responsible for these warehouses (from their profiles)
      const users = await this.userRepository
        .createQueryBuilder('user')
        .innerJoinAndSelect('user.profile', 'profile')
        .where('profile.warehouseId IN (:...warehouseIds)', { warehouseIds })
        .getMany();

      // For each user, send a notification about the expired batches
      for (const user of users) {
        const userExpiredBatches = expiredBatches.filter(batch =>
          batch.warehouseId === user.profile?.warehouseId
        );

        if (userExpiredBatches.length > 0) {
          // Create message about expired batches
          const message = `Обнаружены просроченные партии на складе: ${
            userExpiredBatches.map(batch =>
              `Товар: ${batch.product?.name || 'N/A'}, артикул: ${batch.product?.sku || 'N/A'}, кол-во: ${batch.quantity}`
            ).join('; ')
          }`;

          try {
            // Send notification through telegram channel
            await this.notificationService.sendNotificationToUser(
              user.id,
              'telegram',
              message
            );
            console.log(`Notification sent to user ${user.id} about ${userExpiredBatches.length} expired batches`);
          } catch (error) {
            console.error(`Failed to send notification to user ${user.id}:`, error);
          }
        }
      }
    } catch (error) {
      console.error('Error sending expired batch notifications:', error);
    }
  }
}