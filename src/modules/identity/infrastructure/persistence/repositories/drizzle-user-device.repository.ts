import { Inject, Injectable } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { DATABASE } from '../../../../../shared/infrastructure/database/database.tokens';
import { Database } from '../../../../../shared/infrastructure/database/database.types';
import {
  RegisterUserDeviceInput,
  RevokeUserDeviceInput,
  UserDeviceRepository,
} from '../../../application/ports/user-device.repository';
import { UserDeviceRecord } from '../../../application/types/identity.types';
import { userDevices } from '../identity.schema';
import { toUserDeviceRecord } from './identity-record-mappers';

@Injectable()
export class DrizzleUserDeviceRepository implements UserDeviceRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async register(input: RegisterUserDeviceInput): Promise<UserDeviceRecord> {
    const [row] = await this.db
      .insert(userDevices)
      .values({
        userId: input.userId,
        provider: input.provider,
        platform: input.platform,
        token: input.token,
        deviceId: input.deviceId,
        userAgent: input.userAgent,
        lastSeenAt: input.lastSeenAt ?? new Date(),
      })
      .returning();

    return toUserDeviceRecord(row);
  }

  async findActiveByUserId(userId: string): Promise<UserDeviceRecord[]> {
    const rows = await this.db
      .select()
      .from(userDevices)
      .where(
        and(
          eq(userDevices.userId, userId),
          isNull(userDevices.revokedAt),
          isNull(userDevices.deletedAt),
        ),
      );

    return rows.map((row) => toUserDeviceRecord(row));
  }

  async revoke(input: RevokeUserDeviceInput): Promise<void> {
    await this.db
      .update(userDevices)
      .set({
        revokedAt: input.revokedAt,
        updatedAt: input.revokedAt,
      })
      .where(
        and(
          eq(userDevices.userId, input.userId),
          eq(userDevices.provider, input.provider),
          eq(userDevices.token, input.token),
          isNull(userDevices.deletedAt),
        ),
      );
  }
}
