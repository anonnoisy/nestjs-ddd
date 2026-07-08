import { Inject, Injectable, OnApplicationShutdown } from '@nestjs/common';
import { REDIS_CLIENT } from './redis.tokens';
import { RedisClient } from './redis.types';

interface SetOptions {
  ttlSeconds?: number;
}

@Injectable()
export class RedisService implements OnApplicationShutdown {
  constructor(@Inject(REDIS_CLIENT) private readonly client: RedisClient) {}

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(
    key: string,
    value: string,
    options: SetOptions = {},
  ): Promise<void> {
    if (options.ttlSeconds) {
      await this.client.set(key, value, 'EX', options.ttlSeconds);
      return;
    }

    await this.client.set(key, value);
  }

  async delete(key: string): Promise<void> {
    await this.client.del(key);
  }

  onApplicationShutdown(): void {
    this.client.disconnect();
  }
}
