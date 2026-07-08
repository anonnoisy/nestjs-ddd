import {
  OAuthAccountRecord,
  OAuthStateRecord,
  RefreshTokenFamilyRecord,
  RefreshTokenRecord,
  UserDeviceRecord,
  UserRecord,
} from '../../../application/types/identity.types';
import {
  oauthAccounts,
  oauthStates,
  refreshTokenFamilies,
  refreshTokens,
  userDevices,
  users,
} from '../identity.schema';

type UserRow = typeof users.$inferSelect;
type OAuthAccountRow = typeof oauthAccounts.$inferSelect;
type OAuthStateRow = typeof oauthStates.$inferSelect;
type RefreshTokenFamilyRow = typeof refreshTokenFamilies.$inferSelect;
type RefreshTokenRow = typeof refreshTokens.$inferSelect;
type UserDeviceRow = typeof userDevices.$inferSelect;

export function toUserRecord(row: UserRow): UserRecord {
  return row;
}

export function toOAuthAccountRecord(row: OAuthAccountRow): OAuthAccountRecord {
  return row;
}

export function toOAuthStateRecord(row: OAuthStateRow): OAuthStateRecord {
  return row;
}

export function toRefreshTokenFamilyRecord(
  row: RefreshTokenFamilyRow,
): RefreshTokenFamilyRecord {
  return row;
}

export function toRefreshTokenRecord(row: RefreshTokenRow): RefreshTokenRecord {
  return row;
}

export function toUserDeviceRecord(row: UserDeviceRow): UserDeviceRecord {
  return row;
}
