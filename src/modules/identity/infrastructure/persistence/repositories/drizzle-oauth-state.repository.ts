import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { DATABASE } from '../../../../../shared/infrastructure/database/database.tokens';
import { Database } from '../../../../../shared/infrastructure/database/database.types';
import {
  ConsumeOAuthStateInput,
  CreateOAuthStateInput,
  OAuthStateRepository,
} from '../../../application/ports/oauth-state.repository';
import { OAuthStateRecord } from '../../../application/types/identity.types';
import { oauthStates } from '../identity.schema';
import { toOAuthStateRecord } from './identity-record-mappers';

@Injectable()
export class DrizzleOAuthStateRepository implements OAuthStateRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async create(input: CreateOAuthStateInput): Promise<OAuthStateRecord> {
    const [row] = await this.db
      .insert(oauthStates)
      .values({
        provider: input.provider,
        stateHash: input.stateHash,
        codeVerifierHash: input.codeVerifierHash,
        redirectUri: input.redirectUri,
        returnTo: input.returnTo,
        expiresAt: input.expiresAt,
      })
      .returning();

    return toOAuthStateRecord(row);
  }

  async findActiveByStateHash(
    stateHash: string,
  ): Promise<OAuthStateRecord | null> {
    const [row] = await this.db
      .select()
      .from(oauthStates)
      .where(
        and(
          eq(oauthStates.stateHash, stateHash),
          gt(oauthStates.expiresAt, new Date()),
          isNull(oauthStates.consumedAt),
          isNull(oauthStates.deletedAt),
        ),
      )
      .limit(1);

    return row ? toOAuthStateRecord(row) : null;
  }

  async consume(input: ConsumeOAuthStateInput): Promise<void> {
    await this.db
      .update(oauthStates)
      .set({
        consumedAt: input.consumedAt,
      })
      .where(and(eq(oauthStates.id, input.id), isNull(oauthStates.deletedAt)));
  }
}
