import { ConfigService } from '../../../../shared/infrastructure/config/config.service';
import { RedisService } from '../../../../shared/infrastructure/redis/redis.service';
import { AuthProfileCacheService } from './auth-profile-cache.service';

describe('AuthProfileCacheService', () => {
  it('stores profiles with configured TTL', async () => {
    const set = jest.fn();
    const redis = {
      get: jest.fn(),
      set,
      delete: jest.fn(),
    } as unknown as RedisService;
    const service = new AuthProfileCacheService(redis, {
      authProfileCacheTtlSeconds: 120,
    } as ConfigService);

    await service.set({
      userId: 'user-1',
      type: 'internal',
      name: 'User',
      email: 'user@example.com',
      picture: null,
      status: 'active',
      permissionCodes: ['identity.users.read'],
    });

    expect(set).toHaveBeenCalledWith(
      'auth:profile:user-1',
      JSON.stringify({
        userId: 'user-1',
        type: 'internal',
        name: 'User',
        email: 'user@example.com',
        picture: null,
        status: 'active',
        permissionCodes: ['identity.users.read'],
      }),
      {
        ttlSeconds: 120,
      },
    );
  });

  it('returns cached profiles when the JSON shape is valid', async () => {
    const redis = {
      get: jest.fn().mockResolvedValue(
        JSON.stringify({
          userId: 'user-1',
          type: 'internal',
          name: 'User',
          email: 'user@example.com',
          picture: null,
          status: 'active',
          permissionCodes: ['identity.users.read'],
        }),
      ),
      set: jest.fn(),
      delete: jest.fn(),
    } as unknown as RedisService;
    const service = new AuthProfileCacheService(redis, {} as ConfigService);

    await expect(service.get('user-1')).resolves.toEqual({
      userId: 'user-1',
      type: 'internal',
      name: 'User',
      email: 'user@example.com',
      picture: null,
      status: 'active',
      permissionCodes: ['identity.users.read'],
    });
  });
});
