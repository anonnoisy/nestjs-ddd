import { Inject, Injectable } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { RepositoryOperationOptions } from '../../../../../shared/application/unit-of-work';
import { getDatabaseExecutor } from '../../../../../shared/infrastructure/database/database-executor';
import { DATABASE } from '../../../../../shared/infrastructure/database/database.tokens';
import { Database } from '../../../../../shared/infrastructure/database/database.types';
import { PermissionRepository } from '../../../application/ports/permission.repository';
import {
  permissions,
  rolePermissions,
  userPermissions,
  userRoles,
} from '../identity.schema';

@Injectable()
export class DrizzlePermissionRepository implements PermissionRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async findEffectivePermissionCodesByUserId(
    userId: string,
    options?: RepositoryOperationOptions,
  ): Promise<string[]> {
    const db = getDatabaseExecutor(this.db, options?.transaction);
    const roleRows = await db
      .select({ code: permissions.code })
      .from(userRoles)
      .innerJoin(rolePermissions, eq(rolePermissions.roleId, userRoles.roleId))
      .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
      .where(
        and(
          eq(userRoles.userId, userId),
          isNull(userRoles.deletedAt),
          isNull(rolePermissions.deletedAt),
          isNull(permissions.deletedAt),
        ),
      );
    const directRows = await db
      .select({
        code: permissions.code,
        effect: userPermissions.effect,
      })
      .from(userPermissions)
      .innerJoin(permissions, eq(permissions.id, userPermissions.permissionId))
      .where(
        and(
          eq(userPermissions.userId, userId),
          isNull(userPermissions.deletedAt),
          isNull(permissions.deletedAt),
        ),
      );
    const permissionCodes = new Set(roleRows.map((row) => row.code));

    for (const row of directRows) {
      if (row.effect === 'revoke') {
        permissionCodes.delete(row.code);
        continue;
      }

      permissionCodes.add(row.code);
    }

    return [...permissionCodes];
  }
}
