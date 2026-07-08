import { Inject, Injectable } from '@nestjs/common';
import {
  UNIT_OF_WORK,
  UnitOfWork,
} from '../../../../shared/application/unit-of-work';
import {
  PASSWORD_HASHER,
  PERMISSION_REPOSITORY,
  REFRESH_TOKEN_REPOSITORY,
  USER_REPOSITORY,
} from '../ports/identity-port.tokens';
import { PasswordHasher } from '../ports/password-hasher';
import { PermissionRepository } from '../ports/permission.repository';
import { RefreshTokenRepository } from '../ports/refresh-token.repository';
import { UserRepository } from '../ports/user.repository';
import { AuthProfileCacheService } from '../services/auth-profile-cache.service';
import { AuthTokenService } from '../services/auth-token.service';
import { UserEntity } from '../../domain/entities/user.entity';
import { IdentityErrorCodes } from '../../domain/errors/identity-error-codes';
import { IdentityError } from '../../domain/errors/identity.error';
import { EmailAddress } from '../../domain/value-objects/email-address';
import { PermissionSet } from '../../domain/value-objects/permission-set';
import { AuthResult, toAuthTokens } from './auth-use-case.types';

export interface LoginWithPasswordInput {
  email: string;
  password: string;
  userAgent?: string;
  ipAddress?: string;
}

@Injectable()
export class LoginWithPasswordUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
    @Inject(PERMISSION_REPOSITORY)
    private readonly permissions: PermissionRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly authTokens: AuthTokenService,
    private readonly authProfileCache: AuthProfileCacheService,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(input: LoginWithPasswordInput): Promise<AuthResult> {
    const email = EmailAddress.create(input.email);
    const userRecord = await this.users.findByEmail(email.value);

    if (!userRecord) {
      throw this.invalidCredentials();
    }

    const user = UserEntity.fromRecord(userRecord);
    const passwordHash = user.getPasswordHashForLogin();

    if (!(await this.passwordHasher.verify(input.password, passwordHash))) {
      throw this.invalidCredentials();
    }

    const refreshToken = await this.authTokens.createRefreshToken();
    const session = await this.unitOfWork.transaction(async (transaction) => {
      const options = { transaction };
      const permissionCodes =
        await this.permissions.findEffectivePermissionCodesByUserId(
          user.id,
          options,
        );
      const permissionSet = PermissionSet.from(permissionCodes);
      const profile = user.toAuthProfile(permissionSet);
      const accessToken = this.authTokens.createAccessToken({
        userId: user.id,
        email: user.email,
        permissionCodes: permissionSet.toArray(),
      });
      const family = await this.refreshTokens.createFamily(
        {
          userId: user.id,
          userAgent: input.userAgent,
          ipAddress: input.ipAddress,
        },
        options,
      );
      const refreshTokenRecord = await this.refreshTokens.createToken(
        {
          familyId: family.id,
          tokenHash: refreshToken.tokenHash,
          expiresAt: refreshToken.expiresAt,
        },
        options,
      );

      return {
        accessToken,
        profile,
        refreshTokenRecord,
      };
    });

    await this.authProfileCache.set(session.profile);

    return {
      user: user.raw,
      profile: session.profile,
      tokens: toAuthTokens(session.accessToken, refreshToken),
      refreshTokenRecord: session.refreshTokenRecord,
    };
  }

  private invalidCredentials(): IdentityError {
    return new IdentityError({
      code: IdentityErrorCodes.InvalidCredentials,
      kind: 'unauthorized',
      message: 'Invalid credentials',
    });
  }
}
