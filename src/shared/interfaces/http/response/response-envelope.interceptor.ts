import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import {
  PaginatedResponseEnvelope,
  PaginatedResult,
  ResponseEnvelope,
} from './response-envelope';

type EnvelopeResponse<TData> =
  ResponseEnvelope<TData> | PaginatedResponseEnvelope<TData>;

@Injectable()
export class ResponseEnvelopeInterceptor implements NestInterceptor<
  unknown,
  EnvelopeResponse<unknown>
> {
  intercept(
    _context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<EnvelopeResponse<unknown>> {
    return next.handle().pipe(map((value) => this.wrap(value)));
  }

  private wrap(value: unknown): EnvelopeResponse<unknown> {
    if (this.isResponseEnvelope(value)) {
      return value;
    }

    if (this.isPaginatedResult(value)) {
      return {
        data: value.items,
        meta: value.meta,
      };
    }

    return {
      data: value,
    };
  }

  private isResponseEnvelope(
    value: unknown,
  ): value is EnvelopeResponse<unknown> {
    return this.isObject(value) && 'data' in value;
  }

  private isPaginatedResult(value: unknown): value is PaginatedResult<unknown> {
    return this.isObject(value) && 'items' in value && 'meta' in value;
  }

  private isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
