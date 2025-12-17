import { Injectable } from '@nestjs/common';
import * as TelegramBot from 'node-telegram-bot-api';

@Injectable()
export class TelegramService {
  async sendMessage(token: string, chatId: string, message: string): Promise<void> {
    try {
      const bot = new TelegramBot(token, { polling: false });
      await bot.sendMessage(chatId, message);
    } catch (error) {
      console.error('Error sending Telegram message:', error);
      throw error;
    }
  }

  async sendToChat(chatId: string, message: string, token: string): Promise<void> {
    return this.sendMessage(token, chatId, message);
  }
}