import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../entities/User';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async validateUser(login: string, password: string): Promise<User | null> {
    // Find user by login
    const user = await this.userRepository.findOne({
      where: { login: login },
    });

    if (!user) {
      return null; // User not found
    }

    // Compare the provided password with the stored hash
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (isPasswordValid) {
      // Return the user object without the password hash for security
      const { passwordHash, ...result } = user;
      return result as User;
    }

    return null; // Invalid password
  }

  async generateTokens(userId: number, login: string): Promise<TokenPair> {
    // Generate access token (valid for 4 hours)
    const accessToken = jwt.sign(
      { userId, login, type: 'access' },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: '4h' }
    );

    // Generate refresh token (valid for 7 days)
    const refreshToken = jwt.sign(
      { userId, login, type: 'refresh' },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: '7d' }
    );

    // Hash the refresh token before storing
    const saltRounds = 10;
    const refreshTokenHash = await bcrypt.hash(refreshToken, saltRounds);

    // Save the hashed refresh token to the user record
    await this.userRepository.update(userId, { 
      refreshTokenHash: refreshTokenHash 
    });

    return {
      accessToken,
      refreshToken,
    };
  }
  
  async hashAndSaveRefreshToken(userId: number, refreshToken: string): Promise<void> {
    const saltRounds = 10;
    const refreshTokenHash = await bcrypt.hash(refreshToken, saltRounds);
    await this.userRepository.update(userId, { 
      refreshTokenHash: refreshTokenHash 
    });
  }
}