import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OfflineOperation } from '../entities/offline-operation.entity'; // Assuming this entity exists
import { NotificationService } from '../services/notification/notification.service';
import { User } from '../entities/User';

@Injectable()
export class OfflineSyncAlertService implements OnModuleInit {
  private readonly logger = Logger;

  constructor(
    @InjectRepository(OfflineOperation)
    private offlineOperationRepository: Repository<OfflineOperation>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private notificationService: NotificationService,
  ) {}

  async onModuleInit() {
    // Initialize the service if needed
    this.logger.log('Offline Sync Alert Service initialized');
  }

  @Cron(CronExpression.EVERY_5_MINUTES) // Check every 5 minutes
  async checkOfflineSyncStatus() {
    this.logger.log('Checking offline sync status...');
    
    try {
      // Find offline operations that have not been synced for more than 10 minutes
      const tenMinutesAgo = new Date();
      tenMinutesAgo.setMinutes(tenMinutesAgo.getMinutes() - 10);

      const unsyncedOperations = await this.offlineOperationRepository
        .createQueryBuilder('offlineOperation')
        .where('offlineOperation.synced = :synced', { synced: false })
        .andWhere('offlineOperation.timestamp < :threshold', { threshold: tenMinutesAgo })
        .getMany();

      if (unsyncedOperations.length > 0) {
        this.logger.warn(`Found ${unsyncedOperations.length} operations not synced for more than 10 minutes`);

        // Send alert to admin users
        await this.sendOfflineSyncAlert(unsyncedOperations);
      } else {
        this.logger.log('All offline operations are synced or were recently created');
      }
    } catch (error) {
      this.logger.error(`Error checking offline sync status: ${error.message}`);
    }
  }

  private async sendOfflineSyncAlert(unsyncedOperations: any[]) {
    try {
      // Find admin users to send the notification to
      const adminUsers = await this.userRepository
        .createQueryBuilder('user')
        .innerJoinAndSelect('user.profile', 'profile')
        .where("profile.role = 'admin' OR profile.role LIKE '%admin%'")
        .getMany();

      if (adminUsers.length === 0) {
        this.logger.warn('No admin users found to send offline sync alert');
        return;
      }

      // Create alert message
      const message = `Внимание! Обнаружены офлайн-операции, которые не синхронизировались более 10 минут.\n`
        + `Количество проблемных операций: ${unsyncedOperations.length}\n`
        + `Пожалуйста, проверьте систему синхронизации.`;

      // Send notification to each admin
      for (const adminUser of adminUsers) {
        try {
          await this.notificationService.sendNotificationToUser(
            adminUser.id,
            'telegram', // or other notification channel
            message,
          );
          
          this.logger.log(`Offline sync alert sent to user ${adminUser.id}`);
        } catch (notificationError) {
          this.logger.error(
            `Failed to send offline sync alert to user ${adminUser.id}: ${notificationError.message}`,
          );
        }
      }
    } catch (error) {
      this.logger.error(`Error sending offline sync alert: ${error.message}`);
    }
  }

  // Method to manually trigger a check (for testing purposes)
  async manualCheck() {
    await this.checkOfflineSyncStatus();
  }
}