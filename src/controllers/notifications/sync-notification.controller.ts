import { Controller, Post, Body, HttpCode, HttpStatus, UsePipes, ValidationPipe } from '@nestjs/common';
import { NotificationService } from '../../services/notification/notification.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities/User';
import { IsString, IsNumber, IsOptional } from 'class-validator';

class SyncErrorDto {
  @IsString()
  operationId: string;

  @IsString()
  error: string;

  @IsString()
  @IsOptional()
  details?: string;

  @IsNumber()
  @IsOptional()
  userId?: number; // Optional - user that experienced the sync error
}

@Controller('api/notifications')
export class SyncNotificationController {
  constructor(
    private readonly notificationService: NotificationService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  @Post('sync-error')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async handleSyncError(@Body() dto: SyncErrorDto): Promise<{ success: boolean }> {
    try {
      // Find admin users to notify about the sync error
      const adminUsers = await this.userRepository
        .createQueryBuilder('user')
        .innerJoinAndSelect('user.profile', 'profile')
        .where("profile.role = 'admin' OR profile.role LIKE '%admin%'")
        .getMany();

      if (adminUsers.length === 0) {
        // If no admin users found with the role, find users with admin-like privileges
        // For now, we'll just find users that should be notified about system errors
        console.log('No admin users found, looking for default admin notification targets');
      }

      // Create a message about the sync error
      const message = `Ошибка синхронизации офлайн-операций: 
      Операция: ${dto.operationId}
      Ошибка: ${dto.error}
      ${dto.details ? 'Детали: ' + dto.details : ''}
      ${dto.userId ? 'Пользователь: ' + dto.userId : 'Пользователь: неизвестен'}`;

      // Send notification to each admin user
      for (const adminUser of adminUsers) {
        try {
          await this.notificationService.sendNotificationToUser(
            adminUser.id,
            'telegram',
            message
          );
        } catch (notificationError) {
          console.error(`Failed to send sync error notification to user ${adminUser.id}:`, notificationError);
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Error handling sync error notification:', error);
      return { success: false };
    }
  }
}