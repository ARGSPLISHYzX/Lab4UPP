import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsController } from './notifications.controller';
import { SyncNotificationController } from './sync-notification.controller';
import { NotificationService } from '../services/notification/notification.service';
import { TelegramService } from '../services/telegram/telegram.service';
import { NotificationChannel } from '../entities/NotificationChannel';
import { User } from '../entities/User';

@Module({
  imports: [
    TypeOrmModule.forFeature([NotificationChannel, User]),
  ],
  controllers: [NotificationsController, SyncNotificationController],
  providers: [NotificationService, TelegramService],
  exports: [NotificationService, TelegramService],
})
export class NotificationsModule {}