import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Batch } from '../entities/Batch';
import { Product } from '../entities/Product';
import { Setting } from '../entities/Setting';
import { NotificationService } from './notification/notification.service';
import { User } from '../entities/User';
import { Profile } from '../entities/Profile';

@Injectable()
export class StockAlertService {
  constructor(
    @InjectRepository(Batch)
    private batchRepository: Repository<Batch>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Setting)
    private settingRepository: Repository<Setting>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
    private notificationService: NotificationService,
  ) {}

  async checkLowStock(): Promise<void> {
    try {
      // Get the low stock threshold from settings
      const lowStockSetting = await this.settingRepository.findOne({
        where: { key: 'low_stock_threshold' },
      });
      
      const lowStockThreshold = lowStockSetting ? parseInt(lowStockSetting.value, 10) : 10;

      // Find products with total quantity below the threshold
      const lowStockProducts = await this.batchRepository
        .createQueryBuilder('batch')
        .innerJoin('batch.product', 'product')
        .select([
          'product.id as productId',
          'product.name as productName',
          'product.category as category',
          'SUM(batch.quantity) as totalQuantity',
        ])
        .groupBy('product.id, product.name, product.category')
        .having('SUM(batch.quantity) < :threshold', { threshold: lowStockThreshold })
        .getRawMany();

      // For each low stock product, find the responsible manager
      for (const lowStockProduct of lowStockProducts) {
        // Find users responsible for this product category (managers)
        const responsibleUsers = await this.userRepository
          .createQueryBuilder('user')
          .innerJoinAndSelect('user.profile', 'profile')
          .where('profile.responsibleCategory = :category', { category: lowStockProduct.category })
          .orWhere('profile.role LIKE :rolePattern', { rolePattern: '%manager%' })
          .getMany();

        // Send notification to each responsible user
        for (const user of responsibleUsers) {
          const message = `Низкий остаток товара: ${lowStockProduct.productName} (артикул: N/A), остаток: ${lowStockProduct.totalQuantity} ед.`;
          
          try {
            await this.notificationService.sendNotificationToUser(
              user.id,
              'telegram',
              message
            );
            console.log(`Low stock notification sent to user ${user.id} for product ${lowStockProduct.productName}`);
          } catch (error) {
            console.error(`Failed to send low stock notification to user ${user.id}:`, error);
          }
        }
      }
    } catch (error) {
      console.error('Error checking low stock:', error);
    }
  }
}