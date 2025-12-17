import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpStatus,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class AdminInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    
    // Check if access was forbidden by the guard
    if (request.forbidden) {
      // Set the response status to 403
      const response = context.switchToHttp().getResponse();
      response.status(HttpStatus.FORBIDDEN).json({
        statusCode: HttpStatus.FORBIDDEN,
        error: 'Forbidden',
        message: 'Access denied. Admin role required.',
      });
      return;
    }
    
    return next.handle().pipe(
      catchError((error) => {
        if (error.status === HttpStatus.FORBIDDEN) {
          throw error;
        }
        return throwError(() => error);
      })
    );
  }
}