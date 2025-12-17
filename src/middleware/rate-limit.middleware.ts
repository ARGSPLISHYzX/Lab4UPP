import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';

@Injectable()
export class RateLimitMiddleware {
  private readonly logger = new Logger(RateLimitMiddleware.name);

  createRateLimit(options?: {
    windowMs?: number;
    max?: number;
    message?: string;
    standardHeaders?: boolean;
    legacyHeaders?: boolean;
  }) {
    const {
      windowMs = 60 * 1000, // 1 minute
      max = 100, // Limit each IP to 100 requests per windowMs
      message = { 
        statusCode: 429, 
        error: 'Too Many Requests', 
        message: 'Слишком много запросов с вашего IP адреса', 
        timestamp: new Date().toISOString() 
      },
      standardHeaders = true,
      legacyHeaders = false,
    } = options || {};

    this.logger.log(`Setting up rate limiter: ${max} requests per ${windowMs / 1000} seconds`);

    return rateLimit({
      windowMs,
      max,
      message,
      standardHeaders,
      legacyHeaders,
    });
  }
}