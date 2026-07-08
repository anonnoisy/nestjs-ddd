import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { RepositoryOperationOptions } from '../../../../../shared/application/unit-of-work';
import {
  DatabaseExecutor,
  getDatabaseExecutor,
} from '../../../../../shared/infrastructure/database/database-executor';
import { DATABASE } from '../../../../../shared/infrastructure/database/database.tokens';
import { Database } from '../../../../../shared/infrastructure/database/database.types';
import {
  CreateRefreshTokenFamilyInput,
  CreateRefreshTokenInput,
  RefreshTokenRepository,
  RevokeRefreshTokenFamilyInput,
  RotateRefreshTokenInput,
} from '../../../application/ports/refresh-token.repository';
import {
  RefreshTokenFamilyRecord,
  RefreshTokenRecord,
} from '../../../application/types/identity.types';
import { IdentityErrorCodes } from '../../../domain/errors/identity-error-codes';
import { IdentityError } from '../../../domain/errors/identity.error';
import { refreshTokenFamilies, refreshTokens } from '../identity.schema';
import {
  toRefreshTokenFamilyRecord,
  toRefreshTokenRecord,
} from './identity-record-mappers';

@Injectable()
export class DrizzleRefreshTokenRepository implements RefreshTokenRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async createFamily(
    input: CreateRefreshTokenFamilyInput,
    options?: RepositoryOperationOptions,
  ): Promise<RefreshTokenFamilyRecord> {
    const db = getDatabaseExecutor(this.db, options?.transaction);
    const [row] = await db
      .insert(refreshTokenFamilies)
      .values({
        userId: input.userId,
        userAgent: input.userAgent,
        ipAddress: input.ipAddress,
      })
      .returning();

    return toRefreshTokenFamilyRecord(row);
  }

  async createToken(
    input: CreateRefreshTokenInput,
    options?: RepositoryOperationOptions,
  ): Promise<RefreshTokenRecord> {
    const db = getDatabaseExecutor(this.db, options?.transaction);
    const [row] = await db
      .insert(refreshTokens)
      .values({
        familyId: input.familyId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
      })
      .returning();

    return toRefreshTokenRecord(row);
  }

  async findFamilyById(
    id: string,
    options?: RepositoryOperationOptions,
  ): Promise<RefreshTokenFamilyRecord | null> {
    const db = getDatabaseExecutor(this.db, options?.transaction);
    const [row] = await db
      .select()
      .from(refreshTokenFamilies)
      .where(
        and(
          eq(refreshTokenFamilies.id, id),
          isNull(refreshTokenFamilies.revokedAt),
          isNull(refreshTokenFamilies.deletedAt),
        ),
      )
      .limit(1);

    return row ? toRefreshTokenFamilyRecord(row) : null;
  }

  async findActiveTokenByHash(
    tokenHash: string,
    options?: RepositoryOperationOptions,
  ): Promise<RefreshTokenRecord | null> {
    const db = getDatabaseExecutor(this.db, options?.transaction);
    const [row] = await db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.tokenHash, tokenHash),
          eq(refreshTokens.status, 'active'),
          gt(refreshTokens.expiresAt, new Date()),
          isNull(refreshTokens.revokedAt),
          isNull(refreshTokens.deletedAt),
        ),
      )
      .limit(1);

    return row ? toRefreshTokenRecord(row) : null;
  }

  async rotateToken(
    input: RotateRefreshTokenInput,
    options?: RepositoryOperationOptions,
  ): Promise<RefreshTokenRecord> {
    if (options?.transaction) {
      return this.rotateTokenWithExecutor(
        input,
        getDatabaseExecutor(this.db, options.transaction),
      );
    }

    return this.db.transaction((tx) => this.rotateTokenWithExecutor(input, tx));
  }

  async revokeFamily(
    input: RevokeRefreshTokenFamilyInput,
    options?: RepositoryOperationOptions,
  ): Promise<void> {
    if (options?.transaction) {
      await this.revokeFamilyWithExecutor(
        input,
        getDatabaseExecutor(this.db, options.transaction),
      );
      return;
    }

    await this.db.transaction((tx) => this.revokeFamilyWithExecutor(input, tx));
  }

  private async rotateTokenWithExecutor(
    input: RotateRefreshTokenInput,
    db: DatabaseExecutor,
  ): Promise<RefreshTokenRecord> {
    const [currentToken] = await db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.id, input.currentTokenId),
          eq(refreshTokens.status, 'active'),
          isNull(refreshTokens.deletedAt),
        ),
      )
      .limit(1);

    if (!currentToken) {
      throw this.invalidRefreshToken();
    }

    const [nextToken] = await db
      .insert(refreshTokens)
      .values({
        familyId: currentToken.familyId,
        tokenHash: input.nextTokenHash,
        expiresAt: input.nextExpiresAt,
      })
      .returning();

    const [rotatedToken] = await db
      .update(refreshTokens)
      .set({
        status: 'rotated',
        replacedByTokenId: nextToken.id,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(refreshTokens.id, currentToken.id),
          eq(refreshTokens.status, 'active'),
          isNull(refreshTokens.deletedAt),
        ),
      )
      .returning();

    if (!rotatedToken) {
      throw this.invalidRefreshToken();
    }

    return toRefreshTokenRecord(nextToken);
  }

  private async revokeFamilyWithExecutor(
    input: RevokeRefreshTokenFamilyInput,
    db: DatabaseExecutor,
  ): Promise<void> {
    await db
      .update(refreshTokenFamilies)
      .set({
        revokedAt: input.revokedAt,
        updatedAt: input.revokedAt,
      })
      .where(
        and(
          eq(refreshTokenFamilies.id, input.familyId),
          isNull(refreshTokenFamilies.deletedAt),
        ),
      );

    await db
      .update(refreshTokens)
      .set({
        status: 'revoked',
        revokedAt: input.revokedAt,
        updatedAt: input.revokedAt,
      })
      .where(
        and(
          eq(refreshTokens.familyId, input.familyId),
          eq(refreshTokens.status, 'active'),
          isNull(refreshTokens.deletedAt),
        ),
      );
  }

  private invalidRefreshToken(): IdentityError {
    return new IdentityError({
      code: IdentityErrorCodes.RefreshTokenInvalid,
      kind: 'unauthorized',
      message: 'Refresh token is invalid',
    });
  }
}
