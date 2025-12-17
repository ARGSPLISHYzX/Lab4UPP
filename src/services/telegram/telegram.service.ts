import { Injectable } from '@nestjs/common';
import * as TelegramBot from 'node-telegram-bot-api';

export interface TelegramConfig {
  telegramToken: string;
  telegramChatId: string;
}

@Injectable()
export class TelegramService {
  private botInstances: Map<string, TelegramBot> = new Map();

  async sendMessage(token: string, chatId: string, message: string): Promise<void> {
    try {
      // Check if we already have a bot instance for this token
      let bot = this.botInstances.get(token);

      if (!bot) {
        bot = new TelegramBot(token, { polling: false });
        this.botInstances.set(token, bot);
      }

      await bot.sendMessage(chatId, message);
    } catch (error) {
      console.error('Error sending Telegram message:', error);
      throw new Error(`Failed to send Telegram message: ${error.message}`);
    }
  }

  async sendToChat(chatId: string, message: string, token: string): Promise<void> {
    return this.sendMessage(token, chatId, message);
  }

  async sendNotification(config: TelegramConfig, message: string): Promise<void> {
    if (!config.telegramToken || !config.telegramChatId) {
      throw new Error('Telegram token or chat ID not configured');
    }

    await this.sendMessage(config.telegramToken, config.telegramChatId, message);
  }
}