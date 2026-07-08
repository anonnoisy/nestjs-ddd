import {
  AuthProfile,
  RefreshTokenRecord,
  UserRecord,
} from '../types/identity.types';
import { GeneratedAccessToken } from '../services/auth-token.service';

export interface AuthTokens {
  accessToken: string;
  accessTokenExpiresAt: Date;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}

export interface AuthResult {
  user: UserRecord;
  profile: AuthProfile;
  tokens: AuthTokens;
  refreshTokenRecord: RefreshTokenRecord;
}

export function toAuthTokens(
  accessToken: GeneratedAccessToken,
  refreshToken: {
    token: string;
    expiresAt: Date;
  },
): AuthTokens {
  return {
    accessToken: accessToken.token,
    accessTokenExpiresAt: accessToken.expiresAt,
    refreshToken: refreshToken.token,
    refreshTokenExpiresAt: refreshToken.expiresAt,
  };
}
