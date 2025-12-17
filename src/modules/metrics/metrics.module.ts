import { Module } from '@nestjs/common';
import { MetricsController } from '../controllers/metrics/metrics.controller';
import { MetricsService } from '../services/metrics/metrics.service';

@Module({
  controllers: [MetricsController],
  providers: [MetricsService],
  exports: [MetricsService],
})
export class MetricsModule {}