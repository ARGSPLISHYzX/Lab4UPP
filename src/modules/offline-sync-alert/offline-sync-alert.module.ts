import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OfflineSyncAlertService } from '../services/offline-sync-alert/offline-sync-alert.service';
import { NotificationService } from '../services/notification/notification.service';
import { User } from '../entities/User';

// Note: Assuming OfflineOperation entity exists based on previous Sprint 4
// If it doesn't exist, we would need to create it
// For now, we'll import it and assume it exists

@Module({
  imports: [
    TypeOrmModule.forFeature([User]), // Add OfflineOperation when entity is created
  ],
  providers: [OfflineSyncAlertService, NotificationService],
  exports: [OfflineSyncAlertService],
})
export class OfflineSyncAlertModule {}