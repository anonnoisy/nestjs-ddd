import { Injectable } from '@nestjs/common';
import 'dotenv/config';

@Injectable()
export class ConfigService {
  get databaseUrl(): string {
    return this.readRequired('DATABASE_URL');
  }

  get port(): number {
    return this.readNumber('PORT', 3000);
  }

  get redisUrl(): string {
    return this.read('REDIS_URL', 'redis://localhost:6379');
  }

  get accessTokenSecret(): string {
    return this.readRequired('ACCESS_TOKEN_SECRET');
  }

  get accessTokenTtlSeconds(): number {
    return this.readNumber('ACCESS_TOKEN_TTL_SECONDS', 900);
  }

  get refreshTokenTtlSeconds(): number {
    return this.readNumber('REFRESH_TOKEN_TTL_SECONDS', 2_592_000);
  }

  get authProfileCacheTtlSeconds(): number {
    return this.readNumber('AUTH_PROFILE_CACHE_TTL_SECONDS', 900);
  }

  get s3Endpoint(): string | undefined {
    return this.readOptional('S3_ENDPOINT');
  }

  get s3Region(): string {
    return this.read('S3_REGION', 'auto');
  }

  get s3Bucket(): string | undefined {
    return this.readOptional('S3_BUCKET');
  }

  get s3RootDir(): string {
    return this.read('S3_ROOT_DIR', '');
  }

  get s3AccessKeyId(): string | undefined {
    return this.readOptional('S3_ACCESS_KEY_ID');
  }

  get s3SecretAccessKey(): string | undefined {
    return this.readOptional('S3_SECRET_ACCESS_KEY');
  }

  get s3ForcePathStyle(): boolean {
    return this.readBoolean('S3_FORCE_PATH_STYLE', true);
  }

  get mailFromName(): string {
    return this.read('MAIL_FROM_NAME', 'WMS');
  }

  get mailFromAddress(): string | undefined {
    return this.readOptional('MAIL_FROM_ADDRESS');
  }

  get mailSmtpHost(): string | undefined {
    return this.readOptional('MAIL_SMTP_HOST');
  }

  get mailSmtpPort(): number {
    return this.readNumber('MAIL_SMTP_PORT', 587);
  }

  get mailSmtpSecure(): boolean {
    return this.readBoolean('MAIL_SMTP_SECURE', false);
  }

  get mailSmtpUser(): string | undefined {
    return this.readOptional('MAIL_SMTP_USER');
  }

  get mailSmtpPassword(): string | undefined {
    return this.readOptional('MAIL_SMTP_PASSWORD');
  }

  get pushNotificationProvider(): 'fcm' | 'none' {
    const provider = this.read('PUSH_NOTIFICATION_PROVIDER', 'none');

    if (provider !== 'fcm' && provider !== 'none') {
      throw new Error('PUSH_NOTIFICATION_PROVIDER must be either fcm or none');
    }

    return provider;
  }

  get firebaseProjectId(): string {
    return this.readRequired('FIREBASE_PROJECT_ID');
  }

  get firebaseClientEmail(): string {
    return this.readRequired('FIREBASE_CLIENT_EMAIL');
  }

  get firebasePrivateKey(): string {
    return this.readRequired('FIREBASE_PRIVATE_KEY').replace(/\\n/g, '\n');
  }

  get paymentGatewayProvider(): 'midtrans' | 'none' | 'xendit' {
    const provider = this.read('PAYMENT_GATEWAY_PROVIDER', 'none');

    if (
      provider !== 'midtrans' &&
      provider !== 'none' &&
      provider !== 'xendit'
    ) {
      throw new Error(
        'PAYMENT_GATEWAY_PROVIDER must be either midtrans, none, or xendit',
      );
    }

    return provider;
  }

  get xenditBaseUrl(): string {
    return this.read('XENDIT_BASE_URL', 'https://api.xendit.co');
  }

  get xenditSecretKey(): string {
    return this.readRequired('XENDIT_SECRET_KEY');
  }

  get xenditCallbackToken(): string | undefined {
    return this.readOptional('XENDIT_CALLBACK_TOKEN');
  }

  get midtransCoreApiBaseUrl(): string {
    return this.read(
      'MIDTRANS_CORE_API_BASE_URL',
      this.midtransIsProduction
        ? 'https://api.midtrans.com'
        : 'https://api.sandbox.midtrans.com',
    );
  }

  get midtransSnapBaseUrl(): string {
    return this.read(
      'MIDTRANS_SNAP_BASE_URL',
      this.midtransIsProduction
        ? 'https://app.midtrans.com'
        : 'https://app.sandbox.midtrans.com',
    );
  }

  get midtransServerKey(): string {
    return this.readRequired('MIDTRANS_SERVER_KEY');
  }

  get midtransIsProduction(): boolean {
    return this.readBoolean('MIDTRANS_IS_PRODUCTION', false);
  }

  get googleOAuthClientId(): string | undefined {
    return this.readOptional('GOOGLE_OAUTH_CLIENT_ID');
  }

  get googleOAuthClientSecret(): string | undefined {
    return this.readOptional('GOOGLE_OAUTH_CLIENT_SECRET');
  }

  get googleOAuthAuthorizationUrl(): string {
    return this.read(
      'GOOGLE_OAUTH_AUTHORIZATION_URL',
      'https://accounts.google.com/o/oauth2/v2/auth',
    );
  }

  get googleOAuthTokenUrl(): string {
    return this.read(
      'GOOGLE_OAUTH_TOKEN_URL',
      'https://oauth2.googleapis.com/token',
    );
  }

  get googleOAuthUserInfoUrl(): string {
    return this.read(
      'GOOGLE_OAUTH_USERINFO_URL',
      'https://openidconnect.googleapis.com/v1/userinfo',
    );
  }

  get facebookOAuthClientId(): string | undefined {
    return this.readOptional('FACEBOOK_OAUTH_CLIENT_ID');
  }

  get facebookOAuthClientSecret(): string | undefined {
    return this.readOptional('FACEBOOK_OAUTH_CLIENT_SECRET');
  }

  get facebookOAuthAuthorizationUrl(): string {
    return this.read(
      'FACEBOOK_OAUTH_AUTHORIZATION_URL',
      'https://www.facebook.com/v20.0/dialog/oauth',
    );
  }

  get facebookOAuthTokenUrl(): string {
    return this.read(
      'FACEBOOK_OAUTH_TOKEN_URL',
      'https://graph.facebook.com/v20.0/oauth/access_token',
    );
  }

  get facebookOAuthUserInfoUrl(): string {
    return this.read(
      'FACEBOOK_OAUTH_USERINFO_URL',
      'https://graph.facebook.com/v20.0/me',
    );
  }

  private readRequired(key: string): string {
    const value = process.env[key];

    if (!value) {
      throw new Error(`${key} is required`);
    }

    return value;
  }

  private read(key: string, fallback: string): string {
    return process.env[key] ?? fallback;
  }

  private readOptional(key: string): string | undefined {
    return process.env[key];
  }

  private readNumber(key: string, fallback: number): number {
    const value = process.env[key];

    if (!value) {
      return fallback;
    }

    const parsed = Number(value);

    if (!Number.isFinite(parsed)) {
      throw new Error(`${key} must be a number`);
    }

    return parsed;
  }

  private readBoolean(key: string, fallback: boolean): boolean {
    const value = process.env[key];

    if (!value) {
      return fallback;
    }

    return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
  }
}
