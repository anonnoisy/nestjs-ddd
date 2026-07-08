import { BadRequestException } from '@nestjs/common';
import { ValidationError } from '@nestjs/common/interfaces/external/validation-error.interface';

interface FieldValidationError {
  field: string;
  errors: string[];
}

export function createValidationException(
  validationErrors: ValidationError[],
): BadRequestException {
  return new BadRequestException({
    message: formatValidationErrors(validationErrors),
    error: 'Bad Request',
    statusCode: 400,
  });
}

export function formatValidationErrors(
  validationErrors: ValidationError[],
): FieldValidationError[] {
  return validationErrors.flatMap((error) => formatValidationError(error));
}

function formatValidationError(
  validationError: ValidationError,
  parentField?: string,
): FieldValidationError[] {
  const field = parentField
    ? `${parentField}.${validationError.property}`
    : validationError.property;

  const errors = validationError.constraints
    ? Object.values(validationError.constraints)
    : [];

  const currentError =
    errors.length > 0
      ? [
          {
            field,
            errors,
          },
        ]
      : [];

  const childErrors =
    validationError.children?.flatMap((child) =>
      formatValidationError(child, field),
    ) ?? [];

  return [...currentError, ...childErrors];
}
