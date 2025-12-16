import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AdminUserService } from '../services/admin-user.service';
import { User } from '../entities/User';
import { Profile } from '../entities/Profile';
import { Role } from '../entities/Role';

// Mock repositories and data source
const mockUserRepository = {
  findOne: jest.fn(),
  save: jest.fn(),
};

const mockProfileRepository = {
  findOne: jest.fn(),
  save: jest.fn(),
};

const mockRoleRepository = {
  findOne: jest.fn(),
  save: jest.fn(),
};

const mockDataSource = {
  transaction: jest.fn(),
};

describe('AdminUserService', () => {
  let service: AdminUserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminUserService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(Profile),
          useValue: mockProfileRepository,
        },
        {
          provide: getRepositoryToken(Role),
          useValue: mockRoleRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    service = module.get<AdminUserService>(AdminUserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('checkUserExists', () => {
    it('should return true if user with login exists', async () => {
      mockUserRepository.findOne.mockResolvedValue({ id: 1, login: 'testuser' });
      
      const result = await service.checkUserExists('testuser', 'test@example.com');
      expect(result).toBe(true);
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { login: 'testuser' },
      });
    });

    it('should return true if profile with email exists', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);
      mockProfileRepository.findOne.mockResolvedValue({ id: 1, email: 'test@example.com' });
      
      const result = await service.checkUserExists('testuser', 'test@example.com');
      expect(result).toBe(true);
      expect(mockProfileRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('should return false if neither user nor profile exists', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);
      mockProfileRepository.findOne.mockResolvedValue(null);
      
      const result = await service.checkUserExists('testuser', 'test@example.com');
      expect(result).toBe(false);
    });
  });

  describe('createUser', () => {
    it('should create a new user and profile successfully', async () => {
      const mockUser = { id: 1, login: 'newuser', passwordHash: 'hashed', roleId: 1 };
      const mockRole = { id: 1, name: 'user' };
      
      mockUserRepository.findOne.mockResolvedValue(null); // No existing user
      mockProfileRepository.findOne.mockResolvedValue(null); // No existing profile
      mockRoleRepository.findOne.mockResolvedValue(mockRole);
      
      mockDataSource.transaction.mockImplementation(async (callback) => {
        return callback({
          save: jest.fn().mockImplementation(async (entity) => {
            if (entity instanceof User) {
              return mockUser;
            } else if (entity instanceof Profile) {
              return { ...entity, id: 1 };
            } else if (entity instanceof Role) {
              return mockRole;
            }
            return entity;
          })
        });
      });
      
      const result = await service.createUser(
        'newuser',
        'password123',
        'New User',
        'newuser@example.com',
        '+1234567890',
        'user'
      );
      
      expect(result).toHaveProperty('message', 'User created');
      expect(result).toHaveProperty('firstLoginLink');
      expect(typeof result.firstLoginLink).toBe('string');
      expect(result.firstLoginLink).toContain('/auth/first-login?token=');
    });

    it('should throw error if user with login already exists', async () => {
      mockUserRepository.findOne.mockResolvedValue({ id: 1, login: 'existinguser' });
      
      await expect(service.createUser(
        'existinguser',
        'password123',
        'New User',
        'new@example.com',
        '+1234567890'
      )).rejects.toThrow('User with this login or email already exists');
    });

    it('should throw error if user with email already exists in profile', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);
      mockProfileRepository.findOne.mockResolvedValue({ id: 1, email: 'existing@example.com' });
      
      await expect(service.createUser(
        'newuser',
        'password123',
        'New User',
        'existing@example.com',
        '+1234567890'
      )).rejects.toThrow('User with this login or email already exists');
    });
  });
});