import {
  PushProvider,
  UserDevicePlatform,
  UserDeviceRecord,
} from '../types/identity.types';

export interface RegisterUserDeviceInput {
  userId: string;
  provider: PushProvider;
  platform: UserDevicePlatform;
  token: string;
  deviceId?: string;
  userAgent?: string;
  lastSeenAt?: Date;
}

export interface RevokeUserDeviceInput {
  userId: string;
  provider: PushProvider;
  token: string;
  revokedAt: Date;
}

export interface UserDeviceRepository {
  register(input: RegisterUserDeviceInput): Promise<UserDeviceRecord>;
  findActiveByUserId(userId: string): Promise<UserDeviceRecord[]>;
  revoke(input: RevokeUserDeviceInput): Promise<void>;
}
