import 'reflect-metadata';
import cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AppLogger } from './common/logger/app-logger.service';
import { ApiExceptionFilter } from './common/logger/api-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const logger = app.get(AppLogger);
  app.useLogger(logger);
  app.useGlobalFilters(new ApiExceptionFilter(logger));
  app.use(cookieParser());
  app.setGlobalPrefix('api/v1');
  app.enableCors({
    origin: process.env.CORS_ORIGINS?.split(',').map((origin) => origin.trim()) ?? ['http://localhost:3000'],
    credentials: true
  });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true
  }));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Workroom API')
    .setDescription('CRM Workroom REST API — identity, CRM, sales, work management and collaboration')
    .setVersion('0.4.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  const port = Number(process.env.API_PORT ?? 4000);
  await app.listen(port);
  logger.log(`Workroom API listening on http://localhost:${port}/api/v1`, 'Bootstrap');
  logger.log(`Swagger available at http://localhost:${port}/docs`, 'Bootstrap');
}

bootstrap();
