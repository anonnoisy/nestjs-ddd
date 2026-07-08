import { getNumber, getString, requestForm, requestJson } from './oauth-http';
import {
  BuildAuthorizationUrlInput,
  ExchangeAuthorizationCodeInput,
  OAuthProviderClient,
  OAuthTokenSet,
  OAuthUserProfile,
} from './oauth-provider.types';

interface FacebookOAuthClientOptions {
  clientId: string;
  clientSecret: string;
  authorizationUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
}

export class FacebookOAuthClient implements OAuthProviderClient {
  readonly provider = 'facebook' as const;

  constructor(private readonly options: FacebookOAuthClientOptions) {}

  buildAuthorizationUrl(input: BuildAuthorizationUrlInput): string {
    const url = new URL(this.options.authorizationUrl);

    url.searchParams.set('client_id', this.options.clientId);
    url.searchParams.set('redirect_uri', input.redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('state', input.state);
    url.searchParams.set(
      'scope',
      (input.scopes ?? ['email', 'public_profile']).join(','),
    );

    return url.toString();
  }

  async exchangeAuthorizationCode(
    input: ExchangeAuthorizationCodeInput,
  ): Promise<OAuthTokenSet> {
    const response = await requestForm(this.options.tokenUrl, {
      client_id: this.options.clientId,
      client_secret: this.options.clientSecret,
      code: input.code,
      redirect_uri: input.redirectUri,
    });

    return this.toTokenSet(response);
  }

  async getUserProfile(accessToken: string): Promise<OAuthUserProfile> {
    const url = new URL(this.options.userInfoUrl);

    url.searchParams.set('fields', 'id,name,email,picture');

    const response = await requestJson(url.toString(), {
      Authorization: `Bearer ${accessToken}`,
    });
    const providerUserId = getString(response, 'id');

    if (!providerUserId) {
      throw new Error('Facebook profile response is missing id');
    }

    return {
      provider: this.provider,
      providerUserId,
      email: getString(response, 'email'),
      emailVerified: Boolean(getString(response, 'email')),
      displayName: getString(response, 'name'),
      avatarUrl: this.resolvePictureUrl(response),
      raw: response,
    };
  }

  private toTokenSet(response: Record<string, unknown>): OAuthTokenSet {
    const accessToken = getString(response, 'access_token');

    if (!accessToken) {
      throw new Error('Facebook token response is missing access_token');
    }

    return {
      accessToken,
      expiresAt: this.resolveExpiresAt(getNumber(response, 'expires_in')),
      tokenType: getString(response, 'token_type'),
      raw: response,
    };
  }

  private resolveExpiresAt(expiresInSeconds: number | undefined) {
    return expiresInSeconds
      ? new Date(Date.now() + expiresInSeconds * 1000)
      : undefined;
  }

  private resolvePictureUrl(
    response: Record<string, unknown>,
  ): string | undefined {
    const picture = response.picture;

    if (!this.isRecord(picture)) {
      return undefined;
    }

    const data = picture.data;

    if (!this.isRecord(data)) {
      return undefined;
    }

    return getString(data, 'url');
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
