import { ArgumentsHost } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { DomainError } from '../../../domain/errors/domain.error';
import { SharedErrorCodes } from '../../../domain/errors/shared-error-codes';
import { DomainExceptionFilter } from './domain-exception.filter';

describe('DomainExceptionFilter', () => {
  it('maps domain errors to an HTTP response body', () => {
    const response = {};
    const reply = jest.fn<void, [unknown, unknown, number]>();
    const filter = createFilter(reply);
    const host = {
      switchToHttp: () => ({
        getResponse: () => response,
      }),
    } as unknown as ArgumentsHost;

    filter.catch(
      new DomainError({
        code: SharedErrorCodes.Conflict,
        kind: 'conflict',
        message: 'Resource already exists',
        details: {
          resource: 'sku',
        },
      }),
      host,
    );

    expect(reply).toHaveBeenCalledWith(
      response,
      {
        message: 'Resource already exists',
        error: 'Conflict',
        statusCode: 409,
        code: SharedErrorCodes.Conflict,
        details: {
          resource: 'sku',
        },
      },
      409,
    );
  });

  it('defaults domain errors to unprocessable entity', () => {
    const response = {};
    const reply = jest.fn<void, [unknown, unknown, number]>();
    const filter = createFilter(reply);
    const host = {
      switchToHttp: () => ({
        getResponse: () => response,
      }),
    } as unknown as ArgumentsHost;

    filter.catch(
      new DomainError({
        code: SharedErrorCodes.BusinessRuleViolation,
        message: 'Business rule violated',
      }),
      host,
    );

    expect(reply).toHaveBeenCalledWith(
      response,
      {
        message: 'Business rule violated',
        error: 'Unprocessable Entity',
        statusCode: 422,
        code: SharedErrorCodes.BusinessRuleViolation,
      },
      422,
    );
  });
});

function createFilter(
  reply: jest.Mock<void, [unknown, unknown, number]>,
): DomainExceptionFilter {
  return new DomainExceptionFilter({
    httpAdapter: {
      reply,
    },
  } as unknown as HttpAdapterHost);
}
