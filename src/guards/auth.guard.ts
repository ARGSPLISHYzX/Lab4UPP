import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import * as jwt from 'jsonwebtoken';
import { Repository } from 'typeorm';
import { User } from '../entities/User';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      return false;
    }

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET || 'default_secret') as {
        userId: number;
        login: string;
        type: string;
        iat: number;
        exp: number;
      };

      // Ensure it's an access token, not a refresh token
      if (payload.type !== 'access') {
        return false;
      }

      // Get user from database to attach to request
      const user = await this.userRepository.findOne({
        where: { id: payload.userId },
      });

      if (!user) {
        return false;
      }

      // Attach user to request object
      request.user = user;
      return true;
    } catch (error) {
      return false;
    }
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}