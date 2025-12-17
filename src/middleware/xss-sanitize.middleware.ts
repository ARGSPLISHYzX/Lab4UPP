import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as xss from 'xss';

@Injectable()
export class XssSanitizeMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Sanitize the request body if it exists
    if (req.body && typeof req.body === 'object') {
      req.body = this.sanitizeObject(req.body);
    }

    // Sanitize query parameters if they exist
    if (req.query && typeof req.query === 'object') {
      req.query = this.sanitizeObject(req.query);
    }

    // Sanitize URL parameters if they exist
    if (req.params && typeof req.params === 'object') {
      req.params = this.sanitizeObject(req.params);
    }

    next();
  }

  private sanitizeObject(obj: any): any {
    if (obj === null || obj === undefined) {
      return obj;
    }

    if (typeof obj === 'string') {
      // Apply XSS sanitization to string values
      return xss(obj, {
        // Allow certain tags
        whiteList: {
          p: [],
          br: [],
          strong: [],
          b: [],
          em: [],
          i: [],
          u: [],
          h1: [],
          h2: [],
          h3: [],
          h4: [],
          h5: [],
          h6: [],
          ul: [],
          ol: [],
          li: [],
          a: ['href', 'title'],
          img: ['src', 'alt', 'title']
        },
        // Allow certain attributes
        stripIgnoreTag: true, // Remove tags that are not in the white list
        stripIgnoreTagBody: ['script'], // Remove content of specified tags
      });
    }

    if (Array.isArray(obj)) {
      return obj.map(item => this.sanitizeObject(item));
    }

    if (typeof obj === 'object') {
      const sanitizedObj: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          sanitizedObj[key] = this.sanitizeObject(obj[key]);
        }
      }
      return sanitizedObj;
    }

    return obj;
  }
}