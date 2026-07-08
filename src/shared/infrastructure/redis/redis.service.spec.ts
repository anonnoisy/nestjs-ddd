import { RedisService } from './redis.service';
import { RedisClient } from './redis.types';

describe('RedisService', () => {
  const get = jest.fn();
  const set = jest.fn();
  const del = jest.fn();
  const disconnect = jest.fn();
  const redis = {
    get,
    set,
    del,
    disconnect,
  } as unknown as jest.Mocked<RedisClient>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('sets a value without ttl', async () => {
    const service = new RedisService(redis);

    await service.set('auth:profile:user-id', 'value');

    expect(set).toHaveBeenCalledWith('auth:profile:user-id', 'value');
  });

  it('sets a value with ttl', async () => {
    const service = new RedisService(redis);

    await service.set('auth:refresh-token:token-id', 'value', {
      ttlSeconds: 3600,
    });

    expect(set).toHaveBeenCalledWith(
      'auth:refresh-token:token-id',
      'value',
      'EX',
      3600,
    );
  });

  it('disconnects the redis client on shutdown', () => {
    const service = new RedisService(redis);

    service.onApplicationShutdown();

    expect(disconnect).toHaveBeenCalled();
  });
});
