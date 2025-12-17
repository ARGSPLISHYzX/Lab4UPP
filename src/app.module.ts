import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { ProductsModule } from './modules/products/products.module';
import { BatchesModule } from './modules/batches/batches.module';
import { MovementsModule } from './modules/movements/movements.module';
import { InventoriesModule } from './modules/inventories/inventories.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { StocksModule } from './modules/stocks/stocks.module';
import { ReportsModule } from './modules/reports/reports.module';
import { SettingsModule } from './modules/settings/settings.module';
import { BatchSchedulerModule } from './modules/batch-scheduler/batch-scheduler.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AdminModule } from './modules/admin/admin.module';
import { MetricsModule } from './modules/metrics/metrics.module';
import { OfflineSyncAlertModule } from './modules/offline-sync-alert/offline-sync-alert.module';
import { JwtAuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';

@Module({
  imports: [
    ConfigModule.forRoot(),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'default_secret',
      signOptions: { expiresIn: '1h' },
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'warehouse_db',
      entities: [__dirname + '/entities/*{.ts,.js}'],
      synchronize: true, // Note: In production, use migrations instead
    }),
    AuthModule,
    ProductsModule,
    BatchesModule,
    MovementsModule,
    InventoriesModule,
    DocumentsModule,
    StocksModule,
    ReportsModule,
    SettingsModule,
    BatchSchedulerModule,
    NotificationsModule,
    AdminModule,
    MetricsModule,
    OfflineSyncAlertModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: AdminGuard,  // Apply admin guard globally
    },
  ],
})
export class AppModule {}