import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { Batch } from '../entities/Batch';
import { Product } from '../entities/Product';
import { LocationHistory } from '../entities/location/LocationHistory';

@Module({
  imports: [
    TypeOrmModule.forFeature([Batch, Product, LocationHistory]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}