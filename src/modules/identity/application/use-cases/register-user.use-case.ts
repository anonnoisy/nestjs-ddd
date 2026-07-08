import { Inject, Injectable } from '@nestjs/common';
import {
  UNIT_OF_WORK,
  UnitOfWork,
} from '../../../../shared/application/unit-of-work';
import {
  PASSWORD_HASHER,
  USER_REPOSITORY,
} from '../ports/identity-port.tokens';
import { PasswordHasher } from '../ports/password-hasher';
import { UserRepository } from '../ports/user.repository';
import { UserRecord } from '../types/identity.types';
import { IdentityErrorCodes } from '../../domain/errors/identity-error-codes';
import { IdentityError } from '../../domain/errors/identity.error';
import { EmailAddress } from '../../domain/value-objects/email-address';

export interface RegisterUserInput {
  type: string;
  name: string;
  email: string;
  password: string;
}

@Injectable()
export class RegisterUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(input: RegisterUserInput): Promise<UserRecord> {
    const email = EmailAddress.create(input.email);
    const passwordHash = await this.passwordHasher.hash(input.password);

    return this.unitOfWork.transaction(async (transaction) => {
      const options = { transaction };
      const existingUser = await this.users.findByEmail(email.value, options);

      if (existingUser) {
        throw new IdentityError({
          code: IdentityErrorCodes.EmailAlreadyUsed,
          kind: 'conflict',
          message: 'Email already used',
          details: {
            email: email.value,
          },
        });
      }

      return this.users.create(
        {
          type: input.type,
          name: input.name,
          email: email.value,
          passwordHash,
        },
        options,
      );
    });
  }
}
