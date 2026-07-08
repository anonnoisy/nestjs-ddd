export type OAuthProvider = 'facebook' | 'google';

export interface BuildAuthorizationUrlInput {
  redirectUri: string;
  state: string;
  codeChallenge?: string;
  scopes?: string[];
}

export interface ExchangeAuthorizationCodeInput {
  code: string;
  redirectUri: string;
  codeVerifier?: string;
}

export interface OAuthTokenSet {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  scope?: string;
  tokenType?: string;
  raw: Record<string, unknown>;
}

export interface OAuthUserProfile {
  provider: OAuthProvider;
  providerUserId: string;
  email?: string;
  emailVerified: boolean;
  displayName?: string;
  avatarUrl?: string;
  raw: Record<string, unknown>;
}

export interface OAuthProviderClient {
  readonly provider: OAuthProvider;
  buildAuthorizationUrl(input: BuildAuthorizationUrlInput): string;
  exchangeAuthorizationCode(
    input: ExchangeAuthorizationCodeInput,
  ): Promise<OAuthTokenSet>;
  getUserProfile(accessToken: string): Promise<OAuthUserProfile>;
}
