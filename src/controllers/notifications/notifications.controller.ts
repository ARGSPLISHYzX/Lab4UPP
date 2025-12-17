import { Controller, Post, Body, HttpCode, HttpStatus, UsePipes, ValidationPipe } from '@nestjs/common';
import { NotificationService } from '../../services/notification/notification.service';
import { IsNumber, IsString, IsNotEmpty } from 'class-validator';

class TestNotificationDto {
  @IsNumber()
  @IsNotEmpty()
  channelId: number;

  @IsNumber()
  @IsNotEmpty()
  userId: number;
}

@Controller('api/notifications')
export class NotificationsController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('test')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async sendTestNotification(@Body() dto: TestNotificationDto): Promise<{ success: boolean }> {
    const success = await this.notificationService.sendTestNotification(
      dto.userId,
      dto.channelId
    );
    
    return { success };
  }
}