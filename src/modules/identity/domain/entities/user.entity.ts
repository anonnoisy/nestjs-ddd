import {
  AuthProfile,
  UserRecord,
} from '../../application/types/identity.types';
import { IdentityErrorCodes } from '../errors/identity-error-codes';
import { IdentityError } from '../errors/identity.error';
import { PermissionSet } from '../value-objects/permission-set';

export class UserEntity {
  private constructor(private readonly record: UserRecord) {}

  static fromRecord(record: UserRecord): UserEntity {
    return new UserEntity(record);
  }

  get id(): string {
    return this.record.id;
  }

  get email(): string {
    return this.record.email;
  }

  get isActive(): boolean {
    return this.record.status === 'active';
  }

  get passwordHash(): string | null {
    return this.record.passwordHash;
  }

  get raw(): UserRecord {
    return this.record;
  }

  getPasswordHashForLogin(): string {
    if (!this.isActive || !this.passwordHash) {
      throw new IdentityError({
        code: IdentityErrorCodes.InvalidCredentials,
        kind: 'unauthorized',
        message: 'Invalid credentials',
      });
    }

    return this.passwordHash;
  }

  toAuthProfile(permissionSet: PermissionSet): AuthProfile {
    return {
      userId: this.record.id,
      type: this.record.type,
      name: this.record.name,
      email: this.record.email,
      picture: this.record.picture,
      status: this.record.status,
      permissionCodes: permissionSet.toArray(),
    };
  }
}
