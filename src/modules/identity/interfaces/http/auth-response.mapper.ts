import { AuthResult } from '../../application/use-cases/auth-use-case.types';
import {
  AuthProfile,
  UserRecord,
} from '../../application/types/identity.types';

export interface UserHttpResponse {
  id: string;
  type: string;
  name: string;
  email: string;
  emailVerifiedAt: Date | null;
  picture: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokensHttpResponse {
  accessToken: string;
  accessTokenExpiresAt: Date;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
  refreshTokenFamilyId: string;
}

export interface AuthHttpResponse {
  user: UserHttpResponse;
  profile: AuthProfile;
  tokens: AuthTokensHttpResponse;
}

export function toUserHttpResponse(user: UserRecord): UserHttpResponse {
  return {
    id: user.id,
    type: user.type,
    name: user.name,
    email: user.email,
    emailVerifiedAt: user.emailVerifiedAt,
    picture: user.picture,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function toAuthHttpResponse(result: AuthResult): AuthHttpResponse {
  return {
    user: toUserHttpResponse(result.user),
    profile: result.profile,
    tokens: {
      accessToken: result.tokens.accessToken,
      accessTokenExpiresAt: result.tokens.accessTokenExpiresAt,
      refreshToken: result.tokens.refreshToken,
      refreshTokenExpiresAt: result.tokens.refreshTokenExpiresAt,
      refreshTokenFamilyId: result.refreshTokenRecord.familyId,
    },
  };
}
