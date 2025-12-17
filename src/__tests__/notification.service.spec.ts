import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationService } from '../../src/services/notification/notification.service';
import { TelegramService } from '../../src/services/telegram/telegram.service';
import { NotificationChannel } from '../../src/entities/NotificationChannel';
import { User } from '../../src/entities/User';
import { Batch } from '../../src/entities/Batch';
import { Product } from '../../src/entities/Product';

describe('NotificationService', () => {
  let service: NotificationService;
  let telegramService: TelegramService;
  let notificationChannelRepository: Repository<NotificationChannel>;
  let userRepository: Repository<User>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        TelegramService,
        {
          provide: getRepositoryToken(NotificationChannel),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(User),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(Batch),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(Product),
          useClass: Repository,
        },
      ],
    })
      .overrideProvider(getRepositoryToken(NotificationChannel))
      .useValue({
        findOne: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(User))
      .useValue({
        findOne: jest.fn(),
      })
      .overrideProvider(TelegramService)
      .useValue({
        sendMessage: jest.fn(),
        sendNotification: jest.fn(),
      })
      .compile();

    service = module.get<NotificationService>(NotificationService);
    telegramService = module.get<TelegramService>(TelegramService);
    notificationChannelRepository = module.get<Repository<NotificationChannel>>(
      getRepositoryToken(NotificationChannel),
    );
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendTestNotification', () => {
    it('should send notification successfully when channel and user exist', async () => {
      const userId = 1;
      const channelId = 1;
      const mockChannel = {
        id: channelId,
        name: 'telegram',
        isEnabled: true,
        config: {
          telegramToken: 'test_token',
          telegramChatId: 'test_chat_id',
        },
      } as NotificationChannel;

      const mockUser = {
        id: userId,
        login: 'test_user',
      } as User;

      jest.spyOn(notificationChannelRepository, 'findOne').mockResolvedValue(mockChannel);
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser);
      jest.spyOn(telegramService, 'sendNotification').mockResolvedValue(undefined);

      const result = await service.sendTestNotification(userId, channelId);
      expect(result).toBe(true);
      expect(notificationChannelRepository.findOne).toHaveBeenCalledWith({
        where: { id: channelId, isEnabled: true },
      });
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: userId },
      });
      expect(telegramService.sendNotification).toHaveBeenCalledWith(
        { telegramToken: 'test_token', telegramChatId: 'test_chat_id' },
        'Тестовое сообщение от системы',
      );
    });

    it('should throw error when notification channel not found', async () => {
      const userId = 1;
      const channelId = 999;

      jest.spyOn(notificationChannelRepository, 'findOne').mockResolvedValue(null);

      await expect(service.sendTestNotification(userId, channelId)).rejects.toThrow(
        `Notification channel with id ${channelId} not found or disabled`,
      );
    });

    it('should throw error when channel is disabled', async () => {
      const userId = 1;
      const channelId = 1;
      const mockChannel = {
        id: channelId,
        name: 'telegram',
        isEnabled: false,
        config: null,
      } as NotificationChannel;

      jest.spyOn(notificationChannelRepository, 'findOne').mockResolvedValue(mockChannel);

      await expect(service.sendTestNotification(userId, channelId)).rejects.toThrow(
        `Notification channel with id ${channelId} not found or disabled`,
      );
    });

    it('should throw error when user not found', async () => {
      const userId = 999;
      const channelId = 1;
      const mockChannel = {
        id: channelId,
        name: 'telegram',
        isEnabled: true,
        config: {
          telegramToken: 'test_token',
          telegramChatId: 'test_chat_id',
        },
      } as NotificationChannel;

      const mockUser = null;

      jest.spyOn(notificationChannelRepository, 'findOne').mockResolvedValue(mockChannel);
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser);

      await expect(service.sendTestNotification(userId, channelId)).rejects.toThrow(
        `User with id ${userId} not found`,
      );
    });

    it('should throw error for unsupported notification channel', async () => {
      const userId = 1;
      const channelId = 1;
      const mockChannel = {
        id: channelId,
        name: 'unsupported_channel',
        isEnabled: true,
        config: null,
      } as NotificationChannel;

      const mockUser = {
        id: userId,
        login: 'test_user',
      } as User;

      jest.spyOn(notificationChannelRepository, 'findOne').mockResolvedValue(mockChannel);
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser);

      await expect(service.sendTestNotification(userId, channelId)).rejects.toThrow(
        'Unsupported notification channel: unsupported_channel',
      );
    });
  });

  describe('sendNotificationToUser', () => {
    it('should send notification when channel is enabled', async () => {
      const userId = 1;
      const channelName = 'telegram';
      const message = 'Test message';
      const mockChannel = {
        id: 1,
        name: channelName,
        isEnabled: true,
        config: {
          telegramToken: 'test_token',
          telegramChatId: 'test_chat_id',
        },
      } as NotificationChannel;

      const mockUser = {
        id: userId,
        login: 'test_user',
      } as User;

      jest.spyOn(notificationChannelRepository, 'findOne').mockResolvedValue(mockChannel);
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser);
      jest.spyOn(telegramService, 'sendNotification').mockResolvedValue(undefined);

      const result = await service.sendNotificationToUser(userId, channelName, message);
      expect(result).toBe(true);
      expect(notificationChannelRepository.findOne).toHaveBeenCalledWith({
        where: { name: channelName, isEnabled: true },
      });
      expect(telegramService.sendNotification).toHaveBeenCalledWith(
        { telegramToken: 'test_token', telegramChatId: 'test_chat_id' },
        message,
      );
    });

    it('should throw error when no enabled channel found', async () => {
      const userId = 1;
      const channelName = 'telegram';

      jest.spyOn(notificationChannelRepository, 'findOne').mockResolvedValue(null);

      await expect(service.sendNotificationToUser(userId, channelName, 'Test message')).rejects.toThrow(
        `No enabled notification channel found for: ${channelName}`,
      );
    });
  });
});