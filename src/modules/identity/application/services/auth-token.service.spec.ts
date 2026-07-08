import { ConfigService } from '../../../../shared/infrastructure/config/config.service';
import { TokenHasher } from '../ports/token-hasher';
import { AuthTokenService } from './auth-token.service';

describe('AuthTokenService', () => {
  it('creates and verifies access tokens', () => {
    const service = createService();

    const result = service.createAccessToken({
      userId: 'user-1',
      email: 'user@example.com',
      permissionCodes: ['identity.users.read'],
    });

    expect(result.token).toEqual(expect.any(String));
    expect(result.expiresAt).toBeInstanceOf(Date);
    expect(service.verifyAccessToken(result.token)).toEqual({
      sub: 'user-1',
      email: 'user@example.com',
      permissionCodes: ['identity.users.read'],
    });
  });

  it('creates opaque refresh tokens and stores only the hash output', async () => {
    const hash = jest.fn((token: string) => Promise.resolve(`hashed:${token}`));
    const service = createService({
      hash,
      verify: jest.fn(),
    });

    const result = await service.createRefreshToken();

    expect(result.token).toEqual(expect.any(String));
    expect(result.tokenHash).toBe(`hashed:${result.token}`);
    expect(result.expiresAt).toBeInstanceOf(Date);
  });
});

function createService(tokenHasher?: TokenHasher): AuthTokenService {
  return new AuthTokenService(
    {
      accessTokenSecret: 'test-secret',
      accessTokenTtlSeconds: 900,
      refreshTokenTtlSeconds: 2_592_000,
    } as ConfigService,
    tokenHasher ?? {
      hash: jest.fn((token: string) => Promise.resolve(`hashed:${token}`)),
      verify: jest.fn(),
    },
  );
}
