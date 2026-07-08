import { Injectable } from '@nestjs/common';
import { ConfigService } from '../../../../shared/infrastructure/config/config.service';
import { FacebookOAuthClient } from './facebook-oauth.client';
import { GoogleOAuthClient } from './google-oauth.client';
import { OAuthProvider, OAuthProviderClient } from './oauth-provider.types';

@Injectable()
export class OAuthProviderRegistry {
  private readonly clients = new Map<OAuthProvider, OAuthProviderClient>();

  constructor(config: ConfigService) {
    if (config.googleOAuthClientId && config.googleOAuthClientSecret) {
      this.clients.set(
        'google',
        new GoogleOAuthClient({
          clientId: config.googleOAuthClientId,
          clientSecret: config.googleOAuthClientSecret,
          authorizationUrl: config.googleOAuthAuthorizationUrl,
          tokenUrl: config.googleOAuthTokenUrl,
          userInfoUrl: config.googleOAuthUserInfoUrl,
        }),
      );
    }

    if (config.facebookOAuthClientId && config.facebookOAuthClientSecret) {
      this.clients.set(
        'facebook',
        new FacebookOAuthClient({
          clientId: config.facebookOAuthClientId,
          clientSecret: config.facebookOAuthClientSecret,
          authorizationUrl: config.facebookOAuthAuthorizationUrl,
          tokenUrl: config.facebookOAuthTokenUrl,
          userInfoUrl: config.facebookOAuthUserInfoUrl,
        }),
      );
    }
  }

  get(provider: OAuthProvider): OAuthProviderClient {
    const client = this.clients.get(provider);

    if (!client) {
      throw new Error(`OAuth provider ${provider} is not configured`);
    }

    return client;
  }

  isConfigured(provider: OAuthProvider): boolean {
    return this.clients.has(provider);
  }
}
