import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AppLogger } from './app-logger.service';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: AppLogger) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();

    const isHttp = exception instanceof HttpException;
    const status = isHttp ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse = isHttp ? exception.getResponse() : undefined;
    const message = exception instanceof Error
      ? exception.message
      : typeof exception === 'string'
        ? exception
        : 'Unexpected server error';

    this.logger.error({
      name: exception instanceof Error ? exception.name : 'UnknownException',
      message,
      stack: exception instanceof Error ? exception.stack : undefined,
      status,
      response: exceptionResponse,
      method: request.method,
      path: request.originalUrl
    }, undefined, 'ApiExceptionFilter');

    const body = typeof exceptionResponse === 'object' && exceptionResponse !== null
      ? exceptionResponse as Record<string, unknown>
      : { message: exceptionResponse ?? message };

    response.status(status).json({
      statusCode: status,
      ...body,
      timestamp: new Date().toISOString(),
      path: request.originalUrl
    });
  }
}
