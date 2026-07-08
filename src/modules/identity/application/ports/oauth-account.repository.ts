import { OAuthProvider } from '../../infrastructure/oauth/oauth-provider.types';
import { OAuthAccountRecord } from '../types/identity.types';

export interface FindOAuthAccountInput {
  provider: OAuthProvider;
  providerUserId: string;
}

export interface LinkOAuthAccountInput {
  userId: string;
  provider: OAuthProvider;
  providerUserId: string;
  email?: string;
  emailVerified: boolean;
  displayName?: string;
  avatarUrl?: string;
  accessTokenEncrypted?: string;
  refreshTokenEncrypted?: string;
  tokenExpiresAt?: Date;
  scope?: string;
  rawProfile?: Record<string, unknown>;
}

export interface OAuthAccountRepository {
  findByProviderUserId(
    input: FindOAuthAccountInput,
  ): Promise<OAuthAccountRecord | null>;
  findByUserIdAndProvider(
    userId: string,
    provider: OAuthProvider,
  ): Promise<OAuthAccountRecord | null>;
  link(input: LinkOAuthAccountInput): Promise<OAuthAccountRecord>;
  unlink(id: string): Promise<void>;
}
