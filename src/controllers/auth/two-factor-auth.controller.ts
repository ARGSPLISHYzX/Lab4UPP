import { Controller, Post, Body, HttpCode, HttpStatus, UsePipes, ValidationPipe, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import * as QRCode from 'qrcode';
import * as jwt from 'jsonwebtoken';
import { generateSecret } from '../modules/auth/totp.service';
import { Repository } from 'typeorm';
import { User } from '../entities/User';
import { InjectRepository } from '@nestjs/typeorm';
import { AuthService } from '../modules/auth/services/auth.service';
import * as bcrypt from 'bcrypt';

@Controller('api/auth')
export class TwoFactorAuthController {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private authService: AuthService,
  ) {}

  @Post('/2fa/setup')
  @HttpCode(HttpStatus.OK)
  async setup2FA(@Req() request: Request, @Res() response: Response) {
    // In a real app, the user ID would come from the authenticated session
    // For this example, I'll use a placeholder user ID
    const userId = request['user']?.id || 1; // This assumes user info is attached to request

    // Generate a new secret for the user
    const { secret, otpauthUrl } = generateSecret();

    // Save the secret to the user's record
    await this.userRepository.update(userId, { twoFaSecret: secret });

    // Generate QR code URL for the user to scan
    const qrCodeUrl = await QRCode.toDataURL(otpauthUrl);

    response.json({
      secret,
      qrCodeUrl,
      otpauthUrl,
    });
  }

  @Post('/refresh')
  @HttpCode(HttpStatus.OK)
  async refreshToken(@Body('refreshToken') refreshToken: string, @Res() response: Response) {
    if (!refreshToken) {
      return response.status(HttpStatus.UNAUTHORIZED).json({ message: 'Refresh token required' });
    }

    try {
      // Verify the refresh token format by decoding it (without verifying signature yet)
      const decoded = jwt.decode(refreshToken) as { userId?: number; login?: string };
      
      if (!decoded || !decoded.userId) {
        return response.status(HttpStatus.UNAUTHORIZED).json({ message: 'Invalid refresh token' });
      }

      // Get the user from the database
      const user = await this.userRepository.findOne({
        where: { id: decoded.userId },
      });

      if (!user || !user.refreshTokenHash) {
        return response.status(HttpStatus.UNAUTHORIZED).json({ message: 'Invalid refresh token' });
      }

      // Verify the refresh token by comparing with the stored hash
      const isValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
      if (!isValid) {
        return response.status(HttpStatus.UNAUTHORIZED).json({ message: 'Invalid refresh token' });
      }

      // Generate new tokens
      const newTokens = await this.authService.generateTokens(user.id, user.login);

      // Return new tokens
      response.json({
        accessToken: newTokens.accessToken,
        refreshToken: newTokens.refreshToken,
      });
    } catch (error) {
      return response.status(HttpStatus.UNAUTHORIZED).json({ message: 'Invalid refresh token' });
    }
  }
}