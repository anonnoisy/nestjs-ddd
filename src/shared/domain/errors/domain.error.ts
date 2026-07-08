import { DomainErrorKind } from './domain-error-kind';

interface DomainErrorOptions {
  code: string;
  message: string;
  kind?: DomainErrorKind;
  details?: Record<string, unknown>;
}

export class DomainError extends Error {
  readonly code: string;
  readonly kind: DomainErrorKind;
  readonly details?: Record<string, unknown>;

  constructor(options: DomainErrorOptions) {
    super(options.message);
    this.name = new.target.name;
    this.code = options.code;
    this.kind = options.kind ?? 'business_rule';
    this.details = options.details;
  }
}
