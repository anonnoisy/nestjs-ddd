import { OAuthProvider } from '../../infrastructure/oauth/oauth-provider.types';

export type UserStatus = 'active' | 'inactive';
export type PermissionEffect = 'grant' | 'revoke';
export type RefreshTokenStatus = 'active' | 'revoked' | 'rotated' | 'expired';
export type UserDevicePlatform = 'android' | 'ios' | 'web';
export type PushProvider = 'fcm';

export interface UserRecord {
  id: string;
  type: string;
  name: string;
  email: string;
  passwordHash: string | null;
  emailVerifiedAt: Date | null;
  picture: string | null;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface OAuthAccountRecord {
  id: string;
  userId: string;
  provider: OAuthProvider;
  providerUserId: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
  avatarUrl: string | null;
  accessTokenEncrypted: string | null;
  refreshTokenEncrypted: string | null;
  tokenExpiresAt: Date | null;
  scope: string | null;
  rawProfile: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface PermissionRecord {
  id: string;
  module: string;
  action: string;
  code: string;
  description: string | null;
}

export interface RefreshTokenFamilyRecord {
  id: string;
  userId: string;
  userAgent: string | null;
  ipAddress: string | null;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface RefreshTokenRecord {
  id: string;
  familyId: string;
  tokenHash: string;
  status: RefreshTokenStatus;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedByTokenId: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface OAuthStateRecord {
  id: string;
  provider: OAuthProvider;
  stateHash: string;
  codeVerifierHash: string | null;
  redirectUri: string;
  returnTo: string | null;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
  deletedAt: Date | null;
}

export interface UserDeviceRecord {
  id: string;
  userId: string;
  provider: PushProvider;
  platform: UserDevicePlatform;
  token: string;
  deviceId: string | null;
  userAgent: string | null;
  lastSeenAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface AuthProfile {
  userId: string;
  type: string;
  name: string;
  email: string;
  picture: string | null;
  status: UserStatus;
  permissionCodes: string[];
}
