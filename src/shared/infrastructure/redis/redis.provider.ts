import { Provider } from '@nestjs/common';
import { Redis, RedisOptions } from 'ioredis';
import { ConfigService } from '../config/config.service';
import { REDIS_CLIENT } from './redis.tokens';
import { RedisClient } from './redis.types';

export const redisProvider: Provider = {
  provide: REDIS_CLIENT,
  inject: [ConfigService],
  useFactory: (config: ConfigService): RedisClient => {
    const redisUrl: string = config.redisUrl;
    const options: RedisOptions = {
      lazyConnect: true,
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
    };

    return new Redis(redisUrl, options);
  },
};
