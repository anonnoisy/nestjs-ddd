import { UserRecord } from '../../application/types/identity.types';
import { IdentityErrorCodes } from '../errors/identity-error-codes';
import { PermissionSet } from '../value-objects/permission-set';
import { UserEntity } from './user.entity';

describe('UserEntity', () => {
  it('returns the password hash for active password users', () => {
    const user = UserEntity.fromRecord(createUserRecord());

    expect(user.getPasswordHashForLogin()).toBe('hashed-password');
  });

  it('rejects inactive users for password login', () => {
    const user = UserEntity.fromRecord(
      createUserRecord({
        status: 'inactive',
      }),
    );

    expect(catchError(() => user.getPasswordHashForLogin())).toMatchObject({
      code: IdentityErrorCodes.InvalidCredentials,
    });
  });

  it('rejects users without password credentials for password login', () => {
    const user = UserEntity.fromRecord(
      createUserRecord({
        passwordHash: null,
      }),
    );

    expect(catchError(() => user.getPasswordHashForLogin())).toMatchObject({
      code: IdentityErrorCodes.InvalidCredentials,
    });
  });

  it('maps an auth profile with a normalized permission set', () => {
    const user = UserEntity.fromRecord(createUserRecord());
    const profile = user.toAuthProfile(
      PermissionSet.from([
        'identity.users.read',
        ' identity.users.read ',
        'identity.users.write',
      ]),
    );

    expect(profile).toEqual({
      userId: 'user-1',
      type: 'internal',
      name: 'User',
      email: 'user@example.com',
      picture: null,
      status: 'active',
      permissionCodes: ['identity.users.read', 'identity.users.write'],
    });
  });
});

function createUserRecord(overrides: Partial<UserRecord> = {}): UserRecord {
  return {
    id: 'user-1',
    type: 'internal',
    name: 'User',
    email: 'user@example.com',
    passwordHash: 'hashed-password',
    emailVerifiedAt: null,
    picture: null,
    status: 'active',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    deletedAt: null,
    ...overrides,
  };
}

function catchError(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}
