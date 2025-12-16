import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { BatchSchedulerService } from './batch-scheduler.service';

@Module({
  imports: [
    ScheduleModule.forRoot(), // Enables the scheduler
  ],
  providers: [BatchSchedulerService],
  exports: [BatchSchedulerService],
})
export class BatchSchedulerModule {}