import {
  RepositoryOperationOptions,
  TransactionContext,
  UnitOfWork,
} from '../../../../shared/application/unit-of-work';
import { IdentityErrorCodes } from '../../domain/errors/identity-error-codes';
import { PasswordHasher } from '../ports/password-hasher';
import { PermissionRepository } from '../ports/permission.repository';
import {
  CreateRefreshTokenFamilyInput,
  RefreshTokenRepository,
  RevokeRefreshTokenFamilyInput,
  RotateRefreshTokenInput,
} from '../ports/refresh-token.repository';
import { CreateUserInput, UserRepository } from '../ports/user.repository';
import { AuthProfileCacheService } from '../services/auth-profile-cache.service';
import { AuthTokenService } from '../services/auth-token.service';
import {
  RefreshTokenFamilyRecord,
  RefreshTokenRecord,
  UserRecord,
} from '../types/identity.types';
import { GetAuthProfileUseCase } from './get-auth-profile.use-case';
import { LoginWithPasswordUseCase } from './login-with-password.use-case';
import { LogoutUseCase } from './logout.use-case';
import { RefreshAuthTokenUseCase } from './refresh-auth-token.use-case';
import { RegisterUserUseCase } from './register-user.use-case';

describe('identity auth use cases', () => {
  it('registers a user with a hashed password', async () => {
    const user = createUser();
    let createInput: CreateUserInput | undefined;
    let createOptions: RepositoryOperationOptions | undefined;
    const users = {
      create: jest.fn(
        (
          input: CreateUserInput,
          options?: RepositoryOperationOptions,
        ): Promise<UserRecord> => {
          createInput = input;
          createOptions = options;
          return Promise.resolve(user);
        },
      ),
      findByEmail: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      findByOAuthAccount: jest.fn(),
    } satisfies UserRepository;
    const passwordHasher = {
      hash: jest.fn().mockResolvedValue('hashed-password'),
      verify: jest.fn(),
    } satisfies PasswordHasher;
    const unitOfWork = createUnitOfWork();
    const useCase = new RegisterUserUseCase(users, passwordHasher, unitOfWork);

    await expect(
      useCase.execute({
        type: 'internal',
        name: 'User',
        email: 'user@example.com',
        password: 'plain-password',
      }),
    ).resolves.toEqual(user);
    expect(createInput).toEqual({
      type: 'internal',
      name: 'User',
      email: 'user@example.com',
      passwordHash: 'hashed-password',
    });
    expect(createOptions).toEqual({
      transaction: {
        db: 'transaction-db',
      },
    });
  });

  it('rejects duplicate email registration', async () => {
    const users = {
      create: jest.fn(),
      findByEmail: jest.fn().mockResolvedValue(createUser()),
      findById: jest.fn(),
      findByOAuthAccount: jest.fn(),
    } satisfies UserRepository;
    const useCase = new RegisterUserUseCase(
      users,
      {
        hash: jest.fn(),
        verify: jest.fn(),
      },
      createUnitOfWork(),
    );

    await expect(
      useCase.execute({
        type: 'internal',
        name: 'User',
        email: 'user@example.com',
        password: 'plain-password',
      }),
    ).rejects.toMatchObject({
      code: IdentityErrorCodes.EmailAlreadyUsed,
    });
  });

  it('logs in with password and issues tokens', async () => {
    const user = createUser();
    const refreshTokenRecord = createRefreshTokenRecord();
    const family = createRefreshTokenFamilyRecord();
    let createFamilyInput: CreateRefreshTokenFamilyInput | undefined;
    let createFamilyOptions: RepositoryOperationOptions | undefined;
    const users = {
      create: jest.fn(),
      findByEmail: jest.fn().mockResolvedValue(user),
      findById: jest.fn(),
      findByOAuthAccount: jest.fn(),
    } satisfies UserRepository;
    const refreshTokens = {
      createFamily: jest.fn(
        (
          input: CreateRefreshTokenFamilyInput,
          options?: RepositoryOperationOptions,
        ): Promise<RefreshTokenFamilyRecord> => {
          createFamilyInput = input;
          createFamilyOptions = options;
          return Promise.resolve(family);
        },
      ),
      createToken: jest.fn().mockResolvedValue(refreshTokenRecord),
      findActiveTokenByHash: jest.fn(),
      findFamilyById: jest.fn(),
      rotateToken: jest.fn(),
      revokeFamily: jest.fn(),
    } satisfies RefreshTokenRepository;
    const useCase = new LoginWithPasswordUseCase(
      users,
      {
        hash: jest.fn(),
        verify: jest.fn().mockResolvedValue(true),
      },
      createPermissionRepository(),
      refreshTokens,
      createAuthTokenService(),
      createProfileCache(),
      createUnitOfWork(),
    );

    const result = await useCase.execute({
      email: user.email,
      password: 'plain-password',
      userAgent: 'agent',
      ipAddress: '127.0.0.1',
    });

    expect(result.user).toEqual(user);
    expect(result.profile.permissionCodes).toEqual(['identity.users.read']);
    expect(result.tokens.refreshToken).toBe('refresh-token');
    expect(createFamilyInput).toEqual({
      userId: user.id,
      userAgent: 'agent',
      ipAddress: '127.0.0.1',
    });
    expect(createFamilyOptions).toEqual({
      transaction: {
        db: 'transaction-db',
      },
    });
  });

  it('refreshes auth tokens by rotating the refresh token', async () => {
    const user = createUser();
    const refreshTokenRecord = createRefreshTokenRecord();
    let rotateTokenInput: RotateRefreshTokenInput | undefined;
    let rotateTokenOptions: RepositoryOperationOptions | undefined;
    const refreshTokens = {
      createFamily: jest.fn(),
      createToken: jest.fn(),
      findActiveTokenByHash: jest.fn().mockResolvedValue(refreshTokenRecord),
      findFamilyById: jest
        .fn()
        .mockResolvedValue(createRefreshTokenFamilyRecord()),
      rotateToken: jest.fn(
        (
          input: RotateRefreshTokenInput,
          options?: RepositoryOperationOptions,
        ): Promise<RefreshTokenRecord> => {
          rotateTokenInput = input;
          rotateTokenOptions = options;
          return Promise.resolve(refreshTokenRecord);
        },
      ),
      revokeFamily: jest.fn(),
    } satisfies RefreshTokenRepository;
    const useCase = new RefreshAuthTokenUseCase(
      {
        create: jest.fn(),
        findByEmail: jest.fn(),
        findById: jest.fn().mockResolvedValue(user),
        findByOAuthAccount: jest.fn(),
      },
      createPermissionRepository(),
      refreshTokens,
      createAuthTokenService(),
      createProfileCache(),
      createUnitOfWork(),
    );

    const result = await useCase.execute({
      refreshToken: 'raw-refresh-token',
    });

    expect(result.user).toEqual(user);
    expect(refreshTokens.rotateToken).toHaveBeenCalledTimes(1);
    expect(rotateTokenInput).toMatchObject({
      currentTokenId: refreshTokenRecord.id,
      nextTokenHash: 'refresh-token-hash',
    });
    expect(rotateTokenInput?.nextExpiresAt).toBeInstanceOf(Date);
    expect(rotateTokenOptions).toEqual({
      transaction: {
        db: 'transaction-db',
      },
    });
  });

  it('gets auth profile from cache before hitting repositories', async () => {
    const cachedProfile = {
      userId: 'user-1',
      type: 'internal',
      name: 'User',
      email: 'user@example.com',
      picture: null,
      status: 'active' as const,
      permissionCodes: ['identity.users.read'],
    };
    const users = {
      create: jest.fn(),
      findByEmail: jest.fn(),
      findById: jest.fn(),
      findByOAuthAccount: jest.fn(),
    } satisfies UserRepository;
    const useCase = new GetAuthProfileUseCase(
      users,
      createPermissionRepository(),
      {
        get: jest.fn().mockResolvedValue(cachedProfile),
        set: jest.fn(),
        delete: jest.fn(),
      } as unknown as AuthProfileCacheService,
    );

    await expect(useCase.execute({ userId: 'user-1' })).resolves.toEqual(
      cachedProfile,
    );
    expect(users.findById).not.toHaveBeenCalled();
  });

  it('logs out by revoking the token family and clearing profile cache', async () => {
    let revokeFamilyInput: RevokeRefreshTokenFamilyInput | undefined;
    const refreshTokens = {
      createFamily: jest.fn(),
      createToken: jest.fn(),
      findActiveTokenByHash: jest.fn(),
      findFamilyById: jest.fn(),
      rotateToken: jest.fn(),
      revokeFamily: jest.fn(
        (input: RevokeRefreshTokenFamilyInput): Promise<void> => {
          revokeFamilyInput = input;
          return Promise.resolve();
        },
      ),
    } satisfies RefreshTokenRepository;
    const deleteProfile = jest.fn();
    const authProfileCache = {
      get: jest.fn(),
      set: jest.fn(),
      delete: deleteProfile,
    } as unknown as AuthProfileCacheService;
    const useCase = new LogoutUseCase(
      refreshTokens,
      authProfileCache,
      createUnitOfWork(),
    );

    await useCase.execute({
      userId: 'user-1',
      refreshTokenFamilyId: 'family-1',
    });

    expect(refreshTokens.revokeFamily).toHaveBeenCalledTimes(1);
    expect(revokeFamilyInput).toMatchObject({
      familyId: 'family-1',
    });
    expect(revokeFamilyInput?.revokedAt).toBeInstanceOf(Date);
    expect(deleteProfile).toHaveBeenCalledWith('user-1');
  });
});

function createUser(): UserRecord {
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
  };
}

function createRefreshTokenFamilyRecord(): RefreshTokenFamilyRecord {
  return {
    id: 'family-1',
    userId: 'user-1',
    userAgent: null,
    ipAddress: null,
    revokedAt: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    deletedAt: null,
  };
}

function createRefreshTokenRecord(): RefreshTokenRecord {
  return {
    id: 'refresh-token-1',
    familyId: 'family-1',
    tokenHash: 'current-refresh-token-hash',
    status: 'active',
    expiresAt: new Date('2026-02-01T00:00:00.000Z'),
    revokedAt: null,
    replacedByTokenId: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    deletedAt: null,
  };
}

function createPermissionRepository(): PermissionRepository {
  return {
    findEffectivePermissionCodesByUserId: jest
      .fn()
      .mockResolvedValue(['identity.users.read']),
  };
}

function createAuthTokenService(): AuthTokenService {
  return {
    createAccessToken: jest.fn().mockReturnValue({
      token: 'access-token',
      expiresAt: new Date('2026-01-01T00:15:00.000Z'),
    }),
    createRefreshToken: jest.fn().mockResolvedValue({
      token: 'refresh-token',
      tokenHash: 'refresh-token-hash',
      expiresAt: new Date('2026-02-01T00:00:00.000Z'),
    }),
    hashRefreshToken: jest.fn().mockResolvedValue('current-refresh-token-hash'),
    verifyAccessToken: jest.fn(),
  } as unknown as AuthTokenService;
}

function createProfileCache(): AuthProfileCacheService {
  return {
    get: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
  } as unknown as AuthProfileCacheService;
}

function createUnitOfWork(): UnitOfWork {
  const transaction = async <T>(
    handler: (context: TransactionContext) => Promise<T>,
  ): Promise<T> => handler({ db: 'transaction-db' });

  return {
    transaction: jest.fn(transaction),
  } satisfies UnitOfWork;
}
