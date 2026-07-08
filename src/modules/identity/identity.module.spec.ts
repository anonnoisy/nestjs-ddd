import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '../../shared/infrastructure/config/config.module';
import { DatabaseModule } from '../../shared/infrastructure/database/database.module';
import { RedisModule } from '../../shared/infrastructure/redis/redis.module';
import { IdentityModule } from './identity.module';
import { OAuthProviderRegistry } from './infrastructure/oauth/oauth-provider.registry';

describe('IdentityModule', () => {
  it('compiles with concrete identity providers', async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule, DatabaseModule, RedisModule, IdentityModule],
    }).compile();

    expect(module.get(OAuthProviderRegistry)).toBeInstanceOf(
      OAuthProviderRegistry,
    );

    await module.close();
  });
});
