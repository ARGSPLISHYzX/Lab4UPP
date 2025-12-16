import { Controller, Post, Get, Body, HttpCode, HttpStatus, UsePipes, ValidationPipe, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import * as QRCode from 'qrcode';
import { generateSecret } from '../modules/auth/totp.service';
import { Repository } from 'typeorm';
import { User } from '../entities/User';
import { InjectRepository } from '@nestjs/typeorm';

@Controller('api/auth')
export class TwoFactorAuthController {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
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
}