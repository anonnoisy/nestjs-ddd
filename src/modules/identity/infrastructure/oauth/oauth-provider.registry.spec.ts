import { ConfigService } from '../../../../shared/infrastructure/config/config.service';
import { OAuthProviderRegistry } from './oauth-provider.registry';

describe('OAuthProviderRegistry', () => {
  it('registers configured OAuth providers', () => {
    const registry = new OAuthProviderRegistry({
      googleOAuthClientId: 'google-client',
      googleOAuthClientSecret: 'google-secret',
      googleOAuthAuthorizationUrl:
        'https://accounts.google.com/o/oauth2/v2/auth',
      googleOAuthTokenUrl: 'https://oauth2.googleapis.com/token',
      googleOAuthUserInfoUrl:
        'https://openidconnect.googleapis.com/v1/userinfo',
      facebookOAuthClientId: undefined,
      facebookOAuthClientSecret: undefined,
    } as ConfigService);

    expect(registry.isConfigured('google')).toBe(true);
    expect(registry.isConfigured('facebook')).toBe(false);
    expect(
      registry.get('google').buildAuthorizationUrl({
        redirectUri: 'https://api.example.test/auth/oauth/google/callback',
        state: 'state-value',
        codeChallenge: 'challenge',
      }),
    ).toContain('client_id=google-client');
  });
});
