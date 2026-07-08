import {
  boolean,
  index,
  jsonb,
  PgEnum,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { warehouses } from '../../../warehouse/infrastructure/persistence/warehouse.schema';
import {
  createdAt,
  deletedAt,
  id,
  isNotDeleted,
  updatedAt,
} from '../../../../shared/infrastructure/database/schema-helpers';

export const userStatusEnum: PgEnum<['active', 'inactive']> = pgEnum(
  'user_status',
  ['active', 'inactive'],
);
export const permissionEffectEnum: PgEnum<['grant', 'revoke']> = pgEnum(
  'permission_effect',
  ['grant', 'revoke'],
);
export const refreshTokenStatusEnum: PgEnum<
  ['active', 'revoked', 'rotated', 'expired']
> = pgEnum('refresh_token_status', ['active', 'revoked', 'rotated', 'expired']);
export const pushProviderEnum: PgEnum<['fcm']> = pgEnum('push_provider', [
  'fcm',
]);
export const devicePlatformEnum: PgEnum<['android', 'ios', 'web']> = pgEnum(
  'device_platform',
  ['android', 'ios', 'web'],
);
export const oauthProviderEnum: PgEnum<['google', 'facebook']> = pgEnum(
  'oauth_provider',
  ['google', 'facebook'],
);

export const users = pgTable(
  'users',
  {
    id: id(),
    type: varchar('type', { length: 32 }).notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    passwordHash: text('password_hash'),
    emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
    picture: text('picture'),
    status: userStatusEnum('status').default('active').notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('users_email_unique')
      .on(table.email)
      .where(isNotDeleted(table.deletedAt)),
    index('users_status_idx').on(table.status),
    index('users_deleted_at_idx').on(table.deletedAt),
  ],
);

export const permissions = pgTable(
  'permissions',
  {
    id: id(),
    module: varchar('module', { length: 255 }).notNull(),
    action: varchar('action', { length: 255 }).notNull(),
    code: varchar('code', { length: 120 }).notNull(),
    description: text('description'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('permissions_code_unique')
      .on(table.code)
      .where(isNotDeleted(table.deletedAt)),
    index('permissions_deleted_at_idx').on(table.deletedAt),
  ],
);

export const roles = pgTable(
  'roles',
  {
    id: id(),
    code: varchar('code', { length: 80 }).notNull(),
    name: varchar('name', { length: 120 }).notNull(),
    description: text('description'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('roles_code_unique')
      .on(table.code)
      .where(isNotDeleted(table.deletedAt)),
    index('roles_deleted_at_idx').on(table.deletedAt),
  ],
);

export const rolePermissions = pgTable(
  'role_permissions',
  {
    id: id(),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    permissionId: uuid('permission_id')
      .notNull()
      .references(() => permissions.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('role_permissions_active_unique')
      .on(table.roleId, table.permissionId)
      .where(isNotDeleted(table.deletedAt)),
    index('role_permissions_deleted_at_idx').on(table.deletedAt),
  ],
);

export const userRoles = pgTable(
  'user_roles',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('user_roles_active_unique')
      .on(table.userId, table.roleId)
      .where(isNotDeleted(table.deletedAt)),
    index('user_roles_deleted_at_idx').on(table.deletedAt),
  ],
);

export const userPermissions = pgTable(
  'user_permissions',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    permissionId: uuid('permission_id')
      .notNull()
      .references(() => permissions.id, { onDelete: 'cascade' }),
    effect: permissionEffectEnum('effect').default('grant').notNull(),
    createdAt: createdAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('user_permissions_active_unique')
      .on(table.userId, table.permissionId)
      .where(isNotDeleted(table.deletedAt)),
    index('user_permissions_deleted_at_idx').on(table.deletedAt),
  ],
);

export const userWarehouses = pgTable(
  'user_warehouses',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    warehouseId: uuid('warehouse_id')
      .notNull()
      .references(() => warehouses.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('user_warehouses_active_unique')
      .on(table.userId, table.warehouseId)
      .where(isNotDeleted(table.deletedAt)),
    index('user_warehouses_deleted_at_idx').on(table.deletedAt),
  ],
);

export const refreshTokenFamilies = pgTable(
  'refresh_token_families',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    userAgent: text('user_agent'),
    ipAddress: varchar('ip_address', { length: 64 }),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    index('refresh_token_families_user_id_idx').on(table.userId),
    index('refresh_token_families_deleted_at_idx').on(table.deletedAt),
  ],
);

export const refreshTokens = pgTable(
  'refresh_tokens',
  {
    id: id(),
    familyId: uuid('family_id')
      .notNull()
      .references(() => refreshTokenFamilies.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull(),
    status: refreshTokenStatusEnum('status').default('active').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    replacedByTokenId: uuid('replaced_by_token_id'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('refresh_tokens_token_hash_unique')
      .on(table.tokenHash)
      .where(isNotDeleted(table.deletedAt)),
    index('refresh_tokens_family_id_idx').on(table.familyId),
    index('refresh_tokens_status_idx').on(table.status),
    index('refresh_tokens_deleted_at_idx').on(table.deletedAt),
  ],
);

export const userDevices = pgTable(
  'user_devices',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    provider: pushProviderEnum('provider').default('fcm').notNull(),
    platform: devicePlatformEnum('platform').notNull(),
    token: text('token').notNull(),
    deviceId: varchar('device_id', { length: 255 }),
    userAgent: text('user_agent'),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('user_devices_token_active_unique')
      .on(table.provider, table.token)
      .where(isNotDeleted(table.deletedAt)),
    uniqueIndex('user_devices_device_active_unique')
      .on(table.userId, table.provider, table.deviceId)
      .where(isNotDeleted(table.deletedAt)),
    index('user_devices_user_id_idx').on(table.userId),
    index('user_devices_provider_idx').on(table.provider),
    index('user_devices_deleted_at_idx').on(table.deletedAt),
  ],
);

export const oauthAccounts = pgTable(
  'oauth_accounts',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    provider: oauthProviderEnum('provider').notNull(),
    providerUserId: varchar('provider_user_id', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }),
    emailVerified: boolean('email_verified').default(false).notNull(),
    displayName: varchar('display_name', { length: 255 }),
    avatarUrl: text('avatar_url'),
    accessTokenEncrypted: text('access_token_encrypted'),
    refreshTokenEncrypted: text('refresh_token_encrypted'),
    tokenExpiresAt: timestamp('token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    rawProfile: jsonb('raw_profile').$type<Record<string, unknown>>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('oauth_accounts_provider_user_active_unique')
      .on(table.provider, table.providerUserId)
      .where(isNotDeleted(table.deletedAt)),
    uniqueIndex('oauth_accounts_user_provider_active_unique')
      .on(table.userId, table.provider)
      .where(isNotDeleted(table.deletedAt)),
    index('oauth_accounts_user_id_idx').on(table.userId),
    index('oauth_accounts_email_idx').on(table.email),
    index('oauth_accounts_deleted_at_idx').on(table.deletedAt),
  ],
);

export const oauthStates = pgTable(
  'oauth_states',
  {
    id: id(),
    provider: oauthProviderEnum('provider').notNull(),
    stateHash: varchar('state_hash', { length: 255 }).notNull(),
    codeVerifierHash: varchar('code_verifier_hash', { length: 255 }),
    redirectUri: text('redirect_uri').notNull(),
    returnTo: text('return_to'),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    consumedAt: timestamp('consumed_at', { withTimezone: true }),
    createdAt: createdAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('oauth_states_state_hash_active_unique')
      .on(table.stateHash)
      .where(isNotDeleted(table.deletedAt)),
    index('oauth_states_provider_idx').on(table.provider),
    index('oauth_states_expires_at_idx').on(table.expiresAt),
    index('oauth_states_consumed_at_idx').on(table.consumedAt),
    index('oauth_states_deleted_at_idx').on(table.deletedAt),
  ],
);
