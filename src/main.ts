import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './swagger/swagger.config';
import * as rateLimit from 'express-rate-limit';
import { XssSanitizeMiddleware } from './middleware/xss-sanitize.middleware';
import { MetricsInterceptor } from './interceptors/metrics.interceptor';
import { MetricsService } from './services/metrics/metrics.service';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors();

  // Apply global validation pipe
  app.useGlobalPipes(new ValidationPipe({ 
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Apply rate limiting
  app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
      statusCode: 429,
      error: 'Too Many Requests',
      message: 'Слишком много запросов с вашего IP адреса',
      timestamp: new Date().toISOString()
    },
    standardHeaders: true,
    legacyHeaders: false,
  }));

  // Apply XSS sanitization middleware
  app.use(XssSanitizeMiddleware);

  // Setup Swagger documentation
  setupSwagger(app);

  // Add metrics interceptor
  const metricsService = app.get(MetricsService);
  app.useGlobalInterceptors(new MetricsInterceptor(metricsService));

  // Enable shutdown hooks
  app.enableShutdownHooks();

  await app.listen(process.env.PORT || 3000);
  
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();