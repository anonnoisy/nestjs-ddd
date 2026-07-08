import { IdentityErrorCodes } from '../errors/identity-error-codes';
import { IdentityError } from '../errors/identity.error';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class EmailAddress {
  private constructor(private readonly normalizedValue: string) {}

  static create(value: string): EmailAddress {
    const normalizedValue = value.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(normalizedValue)) {
      throw new IdentityError({
        code: IdentityErrorCodes.InvalidEmail,
        kind: 'validation',
        message: 'Email is invalid',
        details: {
          email: value,
        },
      });
    }

    return new EmailAddress(normalizedValue);
  }

  get value(): string {
    return this.normalizedValue;
  }
}
