import { Inject, Injectable } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { DATABASE } from '../../../../../shared/infrastructure/database/database.tokens';
import { Database } from '../../../../../shared/infrastructure/database/database.types';
import {
  FindOAuthAccountInput,
  LinkOAuthAccountInput,
  OAuthAccountRepository,
} from '../../../application/ports/oauth-account.repository';
import { OAuthProvider } from '../../oauth/oauth-provider.types';
import { OAuthAccountRecord } from '../../../application/types/identity.types';
import { oauthAccounts } from '../identity.schema';
import { toOAuthAccountRecord } from './identity-record-mappers';

@Injectable()
export class DrizzleOAuthAccountRepository implements OAuthAccountRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async findByProviderUserId(
    input: FindOAuthAccountInput,
  ): Promise<OAuthAccountRecord | null> {
    const [row] = await this.db
      .select()
      .from(oauthAccounts)
      .where(
        and(
          eq(oauthAccounts.provider, input.provider),
          eq(oauthAccounts.providerUserId, input.providerUserId),
          isNull(oauthAccounts.deletedAt),
        ),
      )
      .limit(1);

    return row ? toOAuthAccountRecord(row) : null;
  }

  async findByUserIdAndProvider(
    userId: string,
    provider: OAuthProvider,
  ): Promise<OAuthAccountRecord | null> {
    const [row] = await this.db
      .select()
      .from(oauthAccounts)
      .where(
        and(
          eq(oauthAccounts.userId, userId),
          eq(oauthAccounts.provider, provider),
          isNull(oauthAccounts.deletedAt),
        ),
      )
      .limit(1);

    return row ? toOAuthAccountRecord(row) : null;
  }

  async link(input: LinkOAuthAccountInput): Promise<OAuthAccountRecord> {
    const [row] = await this.db
      .insert(oauthAccounts)
      .values({
        userId: input.userId,
        provider: input.provider,
        providerUserId: input.providerUserId,
        email: input.email,
        emailVerified: input.emailVerified,
        displayName: input.displayName,
        avatarUrl: input.avatarUrl,
        accessTokenEncrypted: input.accessTokenEncrypted,
        refreshTokenEncrypted: input.refreshTokenEncrypted,
        tokenExpiresAt: input.tokenExpiresAt,
        scope: input.scope,
        rawProfile: input.rawProfile,
      })
      .returning();

    return toOAuthAccountRecord(row);
  }

  async unlink(id: string): Promise<void> {
    await this.db
      .update(oauthAccounts)
      .set({
        deletedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(and(eq(oauthAccounts.id, id), isNull(oauthAccounts.deletedAt)));
  }
}
