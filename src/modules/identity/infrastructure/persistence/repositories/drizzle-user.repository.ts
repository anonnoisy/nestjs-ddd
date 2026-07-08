import { Inject, Injectable } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { RepositoryOperationOptions } from '../../../../../shared/application/unit-of-work';
import { getDatabaseExecutor } from '../../../../../shared/infrastructure/database/database-executor';
import { DATABASE } from '../../../../../shared/infrastructure/database/database.tokens';
import { Database } from '../../../../../shared/infrastructure/database/database.types';
import {
  CreateUserInput,
  FindByOAuthAccountInput,
  UserRepository,
} from '../../../application/ports/user.repository';
import { UserRecord } from '../../../application/types/identity.types';
import { oauthAccounts, users } from '../identity.schema';
import { toUserRecord } from './identity-record-mappers';

@Injectable()
export class DrizzleUserRepository implements UserRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async create(
    input: CreateUserInput,
    options?: RepositoryOperationOptions,
  ): Promise<UserRecord> {
    const db = getDatabaseExecutor(this.db, options?.transaction);
    const [row] = await db
      .insert(users)
      .values({
        type: input.type,
        name: input.name,
        email: input.email,
        passwordHash: input.passwordHash,
        picture: input.picture,
        emailVerifiedAt: input.emailVerifiedAt,
      })
      .returning();

    return toUserRecord(row);
  }

  async findById(
    id: string,
    options?: RepositoryOperationOptions,
  ): Promise<UserRecord | null> {
    const db = getDatabaseExecutor(this.db, options?.transaction);
    const [row] = await db
      .select()
      .from(users)
      .where(and(eq(users.id, id), isNull(users.deletedAt)))
      .limit(1);

    return row ? toUserRecord(row) : null;
  }

  async findByEmail(
    email: string,
    options?: RepositoryOperationOptions,
  ): Promise<UserRecord | null> {
    const db = getDatabaseExecutor(this.db, options?.transaction);
    const [row] = await db
      .select()
      .from(users)
      .where(and(eq(users.email, email), isNull(users.deletedAt)))
      .limit(1);

    return row ? toUserRecord(row) : null;
  }

  async findByOAuthAccount(
    input: FindByOAuthAccountInput,
    options?: RepositoryOperationOptions,
  ): Promise<UserRecord | null> {
    const db = getDatabaseExecutor(this.db, options?.transaction);
    const [row] = await db
      .select({ user: users })
      .from(oauthAccounts)
      .innerJoin(users, eq(users.id, oauthAccounts.userId))
      .where(
        and(
          eq(oauthAccounts.provider, input.provider),
          eq(oauthAccounts.providerUserId, input.providerUserId),
          isNull(oauthAccounts.deletedAt),
          isNull(users.deletedAt),
        ),
      )
      .limit(1);

    return row ? toUserRecord(row.user) : null;
  }
}
