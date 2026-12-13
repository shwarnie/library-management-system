import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

const GENERIC_SERVER_MESSAGE = 'The server could not complete this request.';

/**
 * Single exit point for errors.
 *
 * 4xx responses keep their developer-facing message (the clients rely on it),
 * 5xx responses are replaced with a generic message so stack traces, Prisma
 * error details and SQL never reach the caller. Request bodies are never
 * logged, because they contain passwords and tokens.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ApiException');

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request & { user?: { userId?: number } }>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method} ${request.originalUrl} failed with ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(status).json(this.buildBody(exception, status));
  }

  private buildBody(exception: unknown, status: number): Record<string, unknown> {
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      return { statusCode: status, message: GENERIC_SERVER_MESSAGE };
    }

    if (!(exception instanceof HttpException)) {
      return { statusCode: status, message: GENERIC_SERVER_MESSAGE };
    }

    const payload = exception.getResponse();
    if (typeof payload === 'string') {
      return { statusCode: status, message: payload };
    }

    const { statusCode, message, error, ...extra } = payload as {
      statusCode?: number;
      message?: string | string[];
      error?: string;
      [key: string]: unknown;
    };

    // Pass extra fields through (for example the existing book in a
    // duplicate-book 409), so clients can act on them.
    return {
      statusCode: statusCode ?? status,
      message: message ?? exception.message,
      ...(error ? { error } : {}),
      ...extra,
    };
  }
}
