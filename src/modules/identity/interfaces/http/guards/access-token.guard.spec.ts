import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthTokenService } from '../../../application/services/auth-token.service';
import { GetAuthProfileUseCase } from '../../../application/use-cases/get-auth-profile.use-case';
import { AuthenticatedRequest, AuthRequest } from '../authenticated-request';
import { AccessTokenGuard } from './access-token.guard';

describe('AccessTokenGuard', () => {
  it('attaches the auth profile for a valid bearer token', async () => {
    const profile = {
      userId: 'user-1',
      type: 'internal',
      name: 'User',
      email: 'user@example.com',
      picture: null,
      status: 'active' as const,
      permissionCodes: ['identity.users.read'],
    };
    const request = {
      headers: {
        authorization: 'Bearer access-token',
      },
    };
    const guard = new AccessTokenGuard(
      {
        verifyAccessToken: jest.fn().mockReturnValue({
          sub: 'user-1',
          email: 'user@example.com',
          permissionCodes: ['identity.users.read'],
        }),
      } as unknown as AuthTokenService,
      {
        execute: jest.fn().mockResolvedValue(profile),
      } as unknown as GetAuthProfileUseCase,
    );

    await expect(guard.canActivate(createContext(request))).resolves.toBe(true);
    expect((request as AuthenticatedRequest).auth).toEqual(profile);
  });

  it('rejects missing bearer tokens', async () => {
    const guard = new AccessTokenGuard(
      {
        verifyAccessToken: jest.fn(),
      } as unknown as AuthTokenService,
      {
        execute: jest.fn(),
      } as unknown as GetAuthProfileUseCase,
    );

    await expect(
      guard.canActivate(createContext({ headers: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});

function createContext(request: AuthRequest): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: <TRequest>() => request as TRequest,
    }),
  } as ExecutionContext;
}
