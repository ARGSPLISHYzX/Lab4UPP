import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { BatchSchedulerService } from './batch-scheduler.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Batch } from '../../entities/Batch';
import { User } from '../../entities/User';
import { Profile } from '../../entities/Profile';
import { Product } from '../../entities/Product';
import { Setting } from '../../entities/Setting';
import { NotificationsModule } from '../notifications/notifications.module';
import { StockAlertService } from '../../services/stock-alert/stock-alert.service';

@Module({
  imports: [
    ScheduleModule.forRoot(), // Enables the scheduler
    TypeOrmModule.forFeature([Batch, User, Profile, Product, Setting]),
    NotificationsModule,
  ],
  providers: [BatchSchedulerService, StockAlertService],
  exports: [BatchSchedulerService],
})
export class BatchSchedulerModule {}