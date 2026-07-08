import {
  AuthProfile,
  UserRecord,
} from '../../application/types/identity.types';
import { AuthResult } from '../../application/use-cases/auth-use-case.types';
import { LoginWithPasswordUseCase } from '../../application/use-cases/login-with-password.use-case';
import { LogoutUseCase } from '../../application/use-cases/logout.use-case';
import { RefreshAuthTokenUseCase } from '../../application/use-cases/refresh-auth-token.use-case';
import { RegisterUserUseCase } from '../../application/use-cases/register-user.use-case';
import { AuthenticatedRequest } from './authenticated-request';
import { AuthController } from './auth.controller';

describe('AuthController', () => {
  it('registers a user and hides password hash', async () => {
    const user = createUserRecord();
    const controller = createController({
      registerUser: {
        execute: jest.fn().mockResolvedValue(user),
      } as unknown as RegisterUserUseCase,
    });

    await expect(
      controller.register({
        type: 'internal',
        name: 'User',
        email: 'user@example.com',
        password: 'password123',
      }),
    ).resolves.toEqual({
      id: user.id,
      type: user.type,
      name: user.name,
      email: user.email,
      emailVerifiedAt: null,
      picture: null,
      status: 'active',
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
  });

  it('logs in and returns auth tokens with the refresh family id', async () => {
    const authResult = createAuthResult();
    const controller = createController({
      loginWithPassword: {
        execute: jest.fn().mockResolvedValue(authResult),
      } as unknown as LoginWithPasswordUseCase,
    });

    await expect(
      controller.login({
        email: 'user@example.com',
        password: 'password123',
      }),
    ).resolves.toMatchObject({
      user: {
        id: 'user-1',
        email: 'user@example.com',
      },
      profile: {
        userId: 'user-1',
      },
      tokens: {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        refreshTokenFamilyId: 'family-1',
      },
    });
  });

  it('returns the authenticated profile for me', () => {
    const controller = createController();
    const profile = createAuthProfile();

    expect(
      controller.me({
        auth: profile,
      } as AuthenticatedRequest),
    ).toEqual(profile);
  });

  it('logs out the authenticated user session', async () => {
    const logout = jest.fn().mockResolvedValue(undefined);
    const controller = createController({
      logout: {
        execute: logout,
      } as unknown as LogoutUseCase,
    });

    await expect(
      controller.logoutSession(
        {
          refreshTokenFamilyId: 'family-1',
        },
        {
          auth: createAuthProfile(),
        } as AuthenticatedRequest,
      ),
    ).resolves.toEqual({ success: true });
    expect(logout).toHaveBeenCalledWith({
      userId: 'user-1',
      refreshTokenFamilyId: 'family-1',
    });
  });
});

interface ControllerOverrides {
  registerUser?: RegisterUserUseCase;
  loginWithPassword?: LoginWithPasswordUseCase;
  refreshAuthToken?: RefreshAuthTokenUseCase;
  logout?: LogoutUseCase;
}

function createController(overrides: ControllerOverrides = {}): AuthController {
  return new AuthController(
    overrides.registerUser ??
      ({
        execute: jest.fn(),
      } as unknown as RegisterUserUseCase),
    overrides.loginWithPassword ??
      ({
        execute: jest.fn(),
      } as unknown as LoginWithPasswordUseCase),
    overrides.refreshAuthToken ??
      ({
        execute: jest.fn(),
      } as unknown as RefreshAuthTokenUseCase),
    overrides.logout ??
      ({
        execute: jest.fn(),
      } as unknown as LogoutUseCase),
  );
}

function createAuthResult(): AuthResult {
  return {
    user: createUserRecord(),
    profile: createAuthProfile(),
    tokens: {
      accessToken: 'access-token',
      accessTokenExpiresAt: new Date('2026-01-01T00:15:00.000Z'),
      refreshToken: 'refresh-token',
      refreshTokenExpiresAt: new Date('2026-02-01T00:00:00.000Z'),
    },
    refreshTokenRecord: {
      id: 'refresh-token-1',
      familyId: 'family-1',
      tokenHash: 'refresh-token-hash',
      status: 'active',
      expiresAt: new Date('2026-02-01T00:00:00.000Z'),
      revokedAt: null,
      replacedByTokenId: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      deletedAt: null,
    },
  };
}

function createAuthProfile(): AuthProfile {
  return {
    userId: 'user-1',
    type: 'internal',
    name: 'User',
    email: 'user@example.com',
    picture: null,
    status: 'active',
    permissionCodes: ['identity.users.read'],
  };
}

function createUserRecord(): UserRecord {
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
