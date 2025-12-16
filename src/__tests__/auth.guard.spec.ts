import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '../guards/auth.guard';
import { User } from '../entities/User';
import * as jwt from 'jsonwebtoken';

// Mock repository
const mockUserRepository = {
  findOne: jest.fn(),
};

describe('AuthGuard', () => {
  let guard: AuthGuard;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthGuard,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    guard = module.get<AuthGuard>(AuthGuard);
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should return false if no authorization header is present', async () => {
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: {},
        }),
      }),
    } as any;

    const result = await guard.canActivate(context);
    expect(result).toBe(false);
  });

  it('should return false if authorization header is malformed', async () => {
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: {
            authorization: 'InvalidToken',
          },
        }),
      }),
    } as any;

    const result = await guard.canActivate(context);
    expect(result).toBe(false);
  });

  it('should return false if token is invalid', async () => {
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: {
            authorization: 'Bearer invalid-token',
          },
        }),
      }),
    } as any;

    const result = await guard.canActivate(context);
    expect(result).toBe(false);
  });

  it('should return false if token type is not access', async () => {
    const fakeToken = jwt.sign(
      { userId: 1, login: 'testuser', type: 'refresh' },
      process.env.JWT_SECRET || 'default_secret',
    );

    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: {
            authorization: `Bearer ${fakeToken}`,
          },
        }),
      }),
    } as any;

    const result = await guard.canActivate(context);
    expect(result).toBe(false);
  });

  it('should return false if user does not exist in DB', async () => {
    const fakeToken = jwt.sign(
      { userId: 999, login: 'nonexistent', type: 'access' },
      process.env.JWT_SECRET || 'default_secret',
    );

    mockUserRepository.findOne.mockResolvedValue(null);

    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: {
            authorization: `Bearer ${fakeToken}`,
          },
        }),
      }),
    } as any;

    const result = await guard.canActivate(context);
    expect(result).toBe(false);
  });

  it('should return true and attach user to request if token is valid', async () => {
    const fakeToken = jwt.sign(
      { userId: 1, login: 'testuser', type: 'access' },
      process.env.JWT_SECRET || 'default_secret',
    );

    const mockUser = { id: 1, login: 'testuser' };
    mockUserRepository.findOne.mockResolvedValue(mockUser);

    const mockRequest = {
      headers: {
        authorization: `Bearer ${fakeToken}`,
      },
    };

    const context = {
      switchToHttp: () => ({
        getRequest: () => mockRequest,
      }),
    } as any;

    const result = await guard.canActivate(context);
    expect(result).toBe(true);
    expect(mockRequest.user).toEqual(mockUser);
  });
});