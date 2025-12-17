import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { MetricsService } from '../../services/metrics/metrics.service';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private readonly metricsService: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startDate = Date.now();
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    // Get the HTTP method and route
    const method = request.method;
    const route = request.route ? request.route.path : 'unknown';

    return next.handle().pipe(
      tap(() => {
        // Calculate duration in seconds
        const endDate = Date.now();
        const durationSeconds = (endDate - startDate) / 1000;

        // Get the status code
        const statusCode = response.statusCode;

        // Record metrics
        this.metricsService.incrementHttpRequestTotal(method, route, statusCode);
        this.metricsService.observeHttpRequestDuration(
          method,
          route,
          statusCode,
          durationSeconds,
        );

        // Increment error counter for 5xx errors
        if (statusCode >= 500) {
          this.metricsService.incrementHttpRequestErrors(method, route, statusCode);
        }
      }),
    );
  }
}