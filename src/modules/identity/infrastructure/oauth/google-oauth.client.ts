import {
  getBoolean,
  getNumber,
  getString,
  requestForm,
  requestJson,
} from './oauth-http';
import {
  BuildAuthorizationUrlInput,
  ExchangeAuthorizationCodeInput,
  OAuthProviderClient,
  OAuthTokenSet,
  OAuthUserProfile,
} from './oauth-provider.types';

interface GoogleOAuthClientOptions {
  clientId: string;
  clientSecret: string;
  authorizationUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
}

export class GoogleOAuthClient implements OAuthProviderClient {
  readonly provider = 'google' as const;

  constructor(private readonly options: GoogleOAuthClientOptions) {}

  buildAuthorizationUrl(input: BuildAuthorizationUrlInput): string {
    const url = new URL(this.options.authorizationUrl);

    url.searchParams.set('client_id', this.options.clientId);
    url.searchParams.set('redirect_uri', input.redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('state', input.state);
    url.searchParams.set(
      'scope',
      (input.scopes ?? ['openid', 'email', 'profile']).join(' '),
    );
    url.searchParams.set('access_type', 'offline');
    url.searchParams.set('prompt', 'consent');

    if (input.codeChallenge) {
      url.searchParams.set('code_challenge', input.codeChallenge);
      url.searchParams.set('code_challenge_method', 'S256');
    }

    return url.toString();
  }

  async exchangeAuthorizationCode(
    input: ExchangeAuthorizationCodeInput,
  ): Promise<OAuthTokenSet> {
    const response = await requestForm(this.options.tokenUrl, {
      client_id: this.options.clientId,
      client_secret: this.options.clientSecret,
      code: input.code,
      code_verifier: input.codeVerifier,
      grant_type: 'authorization_code',
      redirect_uri: input.redirectUri,
    });

    return this.toTokenSet(response);
  }

  async getUserProfile(accessToken: string): Promise<OAuthUserProfile> {
    const response = await requestJson(this.options.userInfoUrl, {
      Authorization: `Bearer ${accessToken}`,
    });
    const providerUserId = getString(response, 'sub');

    if (!providerUserId) {
      throw new Error('Google profile response is missing sub');
    }

    return {
      provider: this.provider,
      providerUserId,
      email: getString(response, 'email'),
      emailVerified: getBoolean(response, 'email_verified') ?? false,
      displayName: getString(response, 'name'),
      avatarUrl: getString(response, 'picture'),
      raw: response,
    };
  }

  private toTokenSet(response: Record<string, unknown>): OAuthTokenSet {
    const accessToken = getString(response, 'access_token');

    if (!accessToken) {
      throw new Error('Google token response is missing access_token');
    }

    return {
      accessToken,
      refreshToken: getString(response, 'refresh_token'),
      expiresAt: this.resolveExpiresAt(getNumber(response, 'expires_in')),
      scope: getString(response, 'scope'),
      tokenType: getString(response, 'token_type'),
      raw: response,
    };
  }

  private resolveExpiresAt(expiresInSeconds: number | undefined) {
    return expiresInSeconds
      ? new Date(Date.now() + expiresInSeconds * 1000)
      : undefined;
  }
}
