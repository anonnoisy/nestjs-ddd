import { IdentityErrorCodes } from '../errors/identity-error-codes';
import { EmailAddress } from './email-address';

describe('EmailAddress', () => {
  it('normalizes email addresses', () => {
    expect(EmailAddress.create(' User@Example.COM ').value).toBe(
      'user@example.com',
    );
  });

  it('rejects invalid email addresses', () => {
    expect(catchError(() => EmailAddress.create('not-email'))).toMatchObject({
      code: IdentityErrorCodes.InvalidEmail,
    });
  });
});

function catchError(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}
