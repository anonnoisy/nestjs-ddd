import { Injectable } from '@nestjs/common';
import { RedisService } from '../../../../shared/infrastructure/redis/redis.service';
import { ConfigService } from '../../../../shared/infrastructure/config/config.service';
import { AuthProfile } from '../types/identity.types';

@Injectable()
export class AuthProfileCacheService {
  constructor(
    private readonly redis: RedisService,
    private readonly config: ConfigService,
  ) {}

  async get(userId: string): Promise<AuthProfile | null> {
    const cached = await this.redis.get(this.createKey(userId));

    if (!cached) {
      return null;
    }

    const parsed: unknown = JSON.parse(cached);

    return this.isAuthProfile(parsed) ? parsed : null;
  }

  async set(profile: AuthProfile): Promise<void> {
    await this.redis.set(
      this.createKey(profile.userId),
      JSON.stringify(profile),
      {
        ttlSeconds: this.config.authProfileCacheTtlSeconds,
      },
    );
  }

  async delete(userId: string): Promise<void> {
    await this.redis.delete(this.createKey(userId));
  }

  private createKey(userId: string): string {
    return `auth:profile:${userId}`;
  }

  private isAuthProfile(value: unknown): value is AuthProfile {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return false;
    }

    const profile = value as Record<string, unknown>;

    return (
      typeof profile.userId === 'string' &&
      typeof profile.type === 'string' &&
      typeof profile.name === 'string' &&
      typeof profile.email === 'string' &&
      (typeof profile.picture === 'string' || profile.picture === null) &&
      (profile.status === 'active' || profile.status === 'inactive') &&
      Array.isArray(profile.permissionCodes) &&
      profile.permissionCodes.every((code) => typeof code === 'string')
    );
  }
}
