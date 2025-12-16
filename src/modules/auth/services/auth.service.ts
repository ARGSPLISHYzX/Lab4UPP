import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../entities/User';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { AuthLog } from '../../entities/auth/AuthLog';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(AuthLog)
    private authLogRepository: Repository<AuthLog>,
  ) {}

  async validateUser(login: string, password: string, ip?: string): Promise<User | null> {
    let userExists = false;
    let success = false;
    
    try {
      // Find user by login
      const user = await this.userRepository.findOne({
        where: { login: login },
      });

      userExists = !!user;
      
      if (!user) {
        // Log failed attempt (user not found)
        const authLog = new AuthLog();
        authLog.userId = null; // Since user doesn't exist
        authLog.ip = ip || 'unknown';
        authLog.success = false;
        await this.authLogRepository.save(authLog);
        
        return null; // User not found
      }

      // Compare the provided password with the stored hash
      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

      if (isPasswordValid) {
        success = true;
        // Return the user object without the password hash for security
        const { passwordHash, ...result } = user;
        // Log successful attempt
        const authLog = new AuthLog();
        authLog.userId = user.id;
        authLog.ip = ip || 'unknown';
        authLog.success = true;
        await this.authLogRepository.save(authLog);
        
        return result as User;
      } else {
        // Log failed attempt (wrong password)
        const authLog = new AuthLog();
        authLog.userId = user.id;
        authLog.ip = ip || 'unknown';
        authLog.success = false;
        await this.authLogRepository.save(authLog);
      }
    } catch (error) {
      // Log error as failed attempt
      const authLog = new AuthLog();
      authLog.userId = userExists ? undefined : null; // userId if user exists, null otherwise
      authLog.ip = ip || 'unknown';
      authLog.success = false;
      await this.authLogRepository.save(authLog);
    }

    return null; // Invalid password or error
  }

  async generateTokens(userId: number, login: string, ip?: string): Promise<TokenPair> {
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

    // Log the token generation (successful authentication)
    const authLog = new AuthLog();
    authLog.userId = userId;
    authLog.ip = ip || 'unknown';
    authLog.success = true;
    await this.authLogRepository.save(authLog);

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
  
  async logAuthAttempt(userId: number | null, ip: string, success: boolean): Promise<void> {
    const authLog = new AuthLog();
    authLog.userId = userId || null;
    authLog.ip = ip;
    authLog.success = success;
    await this.authLogRepository.save(authLog);
  }
}