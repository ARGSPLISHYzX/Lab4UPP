import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationChannel } from '../entities/NotificationChannel';
import { User } from '../entities/User';
import { TelegramService, TelegramConfig } from './telegram.service';

export interface NotificationPayload {
  userId: number;
  channelId: number;
  message: string;
}

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(NotificationChannel)
    private notificationChannelRepository: Repository<NotificationChannel>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private telegramService: TelegramService,
  ) {}

  async sendTestNotification(userId: number, channelId: number): Promise<boolean> {
    // Get the notification channel
    const channel = await this.notificationChannelRepository.findOne({
      where: { id: channelId, isEnabled: true },
    });

    if (!channel) {
      throw new Error(`Notification channel with id ${channelId} not found or disabled`);
    }

    // Get the user
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new Error(`User with id ${userId} not found`);
    }

    // Send the test notification based on the channel type
    const message = 'Тестовое сообщение от системы';

    switch (channel.name.toLowerCase()) {
      case 'telegram':
        if (channel.config?.telegramToken && channel.config?.telegramChatId) {
          const telegramConfig: TelegramConfig = {
            telegramToken: channel.config.telegramToken,
            telegramChatId: channel.config.telegramChatId,
          };

          await this.telegramService.sendNotification(telegramConfig, message);
          return true;
        } else {
          throw new Error('Telegram token or chat ID not configured');
        }

      case 'email':
        // Email implementation would go here
        // For now, we'll skip this until we implement the email service
        console.log(`Email would be sent to: ${channel.config?.email}`);
        return true;

      case 'sms':
        // SMS implementation would go here
        // For now, we'll skip this until we implement the SMS service
        console.log(`SMS would be sent using: ${channel.config?.smsApiKey}`);
        return true;

      default:
        throw new Error(`Unsupported notification channel: ${channel.name}`);
    }
  }

  async sendNotificationToUser(
    userId: number,
    channelName: string,
    message: string
  ): Promise<boolean> {
    // Find an enabled channel of the specified type
    const channel = await this.notificationChannelRepository.findOne({
      where: { name: channelName, isEnabled: true },
    });

    if (!channel) {
      throw new Error(`No enabled notification channel found for: ${channelName}`);
    }

    // Get the user
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new Error(`User with id ${userId} not found`);
    }

    // Send notification based on channel type
    switch (channel.name.toLowerCase()) {
      case 'telegram':
        if (channel.config?.telegramToken && channel.config?.telegramChatId) {
          const telegramConfig: TelegramConfig = {
            telegramToken: channel.config.telegramToken,
            telegramChatId: channel.config.telegramChatId,
          };

          await this.telegramService.sendNotification(telegramConfig, message);
          return true;
        } else {
          throw new Error('Telegram token or chat ID not configured');
        }

      case 'email':
        console.log(`Email would be sent to: ${channel.config?.email}`);
        return true;

      case 'sms':
        console.log(`SMS would be sent using: ${channel.config?.smsApiKey}`);
        return true;

      default:
        throw new Error(`Unsupported notification channel: ${channel.name}`);
    }
  }
}