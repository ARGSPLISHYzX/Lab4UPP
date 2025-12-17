import { Injectable, OnModuleInit } from '@nestjs/common';
import { Counter, Histogram, register, collectDefaultMetrics } from 'prom-client';

@Injectable()
export class MetricsService implements OnModuleInit {
  private httpRequestTotal: Counter;
  private httpRequestDuration: Histogram;
  private httpRequestErrors: Counter;

  constructor() {
    // Initialize default metrics
    collectDefaultMetrics();

    // Create custom metrics
    this.httpRequestTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
    });

    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.1, 0.5, 1, 2, 5, 10], // Custom buckets for response time
    });

    this.httpRequestErrors = new Counter({
      name: 'http_request_errors_total',
      help: 'Total number of HTTP request errors',
      labelNames: ['method', 'route', 'status_code'],
    });
  }

  async onModuleInit() {
    // Metrics are collected automatically
  }

  // Increment request counter
  incrementHttpRequestTotal(method: string, route: string, statusCode: number) {
    this.httpRequestTotal.inc({ method, route, statusCode });
  }

  // Observe request duration
  observeHttpRequestDuration(
    method: string,
    route: string,
    statusCode: number,
    durationSeconds: number,
  ) {
    this.httpRequestDuration.observe({ method, route, statusCode }, durationSeconds);
  }

  // Increment error counter
  incrementHttpRequestErrors(method: string, route: string, statusCode: number) {
    this.httpRequestErrors.inc({ method, route, statusCode });
  }

  // Get metrics registry
  getMetrics() {
    return register.metrics();
  }

  // Reset all metrics (for testing purposes)
  resetMetrics() {
    this.httpRequestTotal.reset();
    this.httpRequestDuration.reset();
    this.httpRequestErrors.reset();
    register.resetMetrics();
  }
}