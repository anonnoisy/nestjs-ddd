import { DomainError } from '../../../../shared/domain/errors/domain.error';
import { DomainErrorKind } from '../../../../shared/domain/errors/domain-error-kind';
import { IdentityErrorCode } from './identity-error-codes';

interface IdentityErrorOptions {
  code: IdentityErrorCode;
  message: string;
  kind?: DomainErrorKind;
  details?: Record<string, unknown>;
}

export class IdentityError extends DomainError {
  constructor(options: IdentityErrorOptions) {
    super(options);
  }
}
