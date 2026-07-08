import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { DomainErrorKind } from '../../../domain/errors/domain-error-kind';
import { DomainError } from '../../../domain/errors/domain.error';

interface DomainErrorResponse {
  message: string;
  error: string;
  statusCode: number;
  code: string;
  details?: Record<string, unknown>;
}

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter<DomainError> {
  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: DomainError, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const context = host.switchToHttp();
    const response = context.getResponse<unknown>();
    const statusCode = this.resolveStatusCode(exception.kind);

    httpAdapter.reply(
      response,
      this.createResponseBody(exception, statusCode),
      statusCode,
    );
  }

  private createResponseBody(
    exception: DomainError,
    statusCode: number,
  ): DomainErrorResponse {
    return {
      message: exception.message,
      error: this.resolveErrorName(statusCode),
      statusCode,
      code: exception.code,
      ...(exception.details ? { details: exception.details } : {}),
    };
  }

  private resolveStatusCode(kind: DomainErrorKind): number {
    const statusCodes: Record<DomainErrorKind, number> = {
      business_rule: HttpStatus.UNPROCESSABLE_ENTITY,
      conflict: HttpStatus.CONFLICT,
      forbidden: HttpStatus.FORBIDDEN,
      not_found: HttpStatus.NOT_FOUND,
      unauthorized: HttpStatus.UNAUTHORIZED,
      validation: HttpStatus.BAD_REQUEST,
    };

    return statusCodes[kind];
  }

  private resolveErrorName(statusCode: number): string {
    const errorNames: Record<number, string> = {
      [HttpStatus.BAD_REQUEST]: 'Bad Request',
      [HttpStatus.UNAUTHORIZED]: 'Unauthorized',
      [HttpStatus.FORBIDDEN]: 'Forbidden',
      [HttpStatus.NOT_FOUND]: 'Not Found',
      [HttpStatus.CONFLICT]: 'Conflict',
      [HttpStatus.UNPROCESSABLE_ENTITY]: 'Unprocessable Entity',
    };

    return errorNames[statusCode] ?? 'Internal Server Error';
  }
}
