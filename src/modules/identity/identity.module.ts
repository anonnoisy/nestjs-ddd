import { Module } from '@nestjs/common';
import {
  OAUTH_ACCOUNT_REPOSITORY,
  OAUTH_STATE_REPOSITORY,
  PASSWORD_HASHER,
  PERMISSION_REPOSITORY,
  REFRESH_TOKEN_REPOSITORY,
  TOKEN_HASHER,
  USER_DEVICE_REPOSITORY,
  USER_REPOSITORY,
} from './application/ports/identity-port.tokens';
import { AuthProfileCacheService } from './application/services/auth-profile-cache.service';
import { AuthTokenService } from './application/services/auth-token.service';
import { GetAuthProfileUseCase } from './application/use-cases/get-auth-profile.use-case';
import { LoginWithPasswordUseCase } from './application/use-cases/login-with-password.use-case';
import { LogoutUseCase } from './application/use-cases/logout.use-case';
import { RefreshAuthTokenUseCase } from './application/use-cases/refresh-auth-token.use-case';
import { RegisterUserUseCase } from './application/use-cases/register-user.use-case';
import { OAuthProviderRegistry } from './infrastructure/oauth/oauth-provider.registry';
import { DrizzleOAuthAccountRepository } from './infrastructure/persistence/repositories/drizzle-oauth-account.repository';
import { DrizzleOAuthStateRepository } from './infrastructure/persistence/repositories/drizzle-oauth-state.repository';
import { DrizzlePermissionRepository } from './infrastructure/persistence/repositories/drizzle-permission.repository';
import { DrizzleRefreshTokenRepository } from './infrastructure/persistence/repositories/drizzle-refresh-token.repository';
import { DrizzleUserDeviceRepository } from './infrastructure/persistence/repositories/drizzle-user-device.repository';
import { DrizzleUserRepository } from './infrastructure/persistence/repositories/drizzle-user.repository';
import { Argon2PasswordHasher } from './infrastructure/security/argon2-password-hasher';
import { Sha256TokenHasher } from './infrastructure/security/sha256-token-hasher';
import { AuthController } from './interfaces/http/auth.controller';
import { AccessTokenGuard } from './interfaces/http/guards/access-token.guard';

@Module({
  controllers: [AuthController],
  providers: [
    AccessTokenGuard,
    OAuthProviderRegistry,
    AuthProfileCacheService,
    AuthTokenService,
    GetAuthProfileUseCase,
    LoginWithPasswordUseCase,
    LogoutUseCase,
    RefreshAuthTokenUseCase,
    RegisterUserUseCase,
    Argon2PasswordHasher,
    Sha256TokenHasher,
    DrizzleOAuthAccountRepository,
    DrizzleOAuthStateRepository,
    DrizzlePermissionRepository,
    DrizzleRefreshTokenRepository,
    DrizzleUserDeviceRepository,
    DrizzleUserRepository,
    {
      provide: OAUTH_ACCOUNT_REPOSITORY,
      useExisting: DrizzleOAuthAccountRepository,
    },
    {
      provide: OAUTH_STATE_REPOSITORY,
      useExisting: DrizzleOAuthStateRepository,
    },
    {
      provide: PASSWORD_HASHER,
      useExisting: Argon2PasswordHasher,
    },
    {
      provide: PERMISSION_REPOSITORY,
      useExisting: DrizzlePermissionRepository,
    },
    {
      provide: REFRESH_TOKEN_REPOSITORY,
      useExisting: DrizzleRefreshTokenRepository,
    },
    {
      provide: TOKEN_HASHER,
      useExisting: Sha256TokenHasher,
    },
    {
      provide: USER_DEVICE_REPOSITORY,
      useExisting: DrizzleUserDeviceRepository,
    },
    {
      provide: USER_REPOSITORY,
      useExisting: DrizzleUserRepository,
    },
  ],
  exports: [
    OAuthProviderRegistry,
    AuthProfileCacheService,
    AuthTokenService,
    GetAuthProfileUseCase,
    LoginWithPasswordUseCase,
    LogoutUseCase,
    RefreshAuthTokenUseCase,
    RegisterUserUseCase,
    OAUTH_ACCOUNT_REPOSITORY,
    OAUTH_STATE_REPOSITORY,
    PASSWORD_HASHER,
    PERMISSION_REPOSITORY,
    REFRESH_TOKEN_REPOSITORY,
    TOKEN_HASHER,
    USER_DEVICE_REPOSITORY,
    USER_REPOSITORY,
  ],
})
export class IdentityModule {}
