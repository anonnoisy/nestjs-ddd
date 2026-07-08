import { Inject, Injectable } from '@nestjs/common';
import {
  RepositoryOperationOptions,
  UNIT_OF_WORK,
  UnitOfWork,
} from '../../../../shared/application/unit-of-work';
import {
  PERMISSION_REPOSITORY,
  REFRESH_TOKEN_REPOSITORY,
  USER_REPOSITORY,
} from '../ports/identity-port.tokens';
import { PermissionRepository } from '../ports/permission.repository';
import { RefreshTokenRepository } from '../ports/refresh-token.repository';
import { UserRepository } from '../ports/user.repository';
import { AuthProfileCacheService } from '../services/auth-profile-cache.service';
import { AuthTokenService } from '../services/auth-token.service';
import { UserRecord } from '../types/identity.types';
import { UserEntity } from '../../domain/entities/user.entity';
import { IdentityErrorCodes } from '../../domain/errors/identity-error-codes';
import { IdentityError } from '../../domain/errors/identity.error';
import { PermissionSet } from '../../domain/value-objects/permission-set';
import { AuthResult, toAuthTokens } from './auth-use-case.types';

export interface RefreshAuthTokenInput {
  refreshToken: string;
}

@Injectable()
export class RefreshAuthTokenUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PERMISSION_REPOSITORY)
    private readonly permissions: PermissionRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly authTokens: AuthTokenService,
    private readonly authProfileCache: AuthProfileCacheService,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(input: RefreshAuthTokenInput): Promise<AuthResult> {
    const tokenHash = await this.authTokens.hashRefreshToken(
      input.refreshToken,
    );
    const refreshToken = await this.authTokens.createRefreshToken();
    const session = await this.unitOfWork.transaction(async (transaction) => {
      const options = { transaction };
      const currentRefreshToken =
        await this.refreshTokens.findActiveTokenByHash(tokenHash, options);

      if (!currentRefreshToken) {
        throw this.invalidRefreshToken();
      }

      const userRecord = await this.findUserByRefreshToken(
        currentRefreshToken.familyId,
        options,
      );
      const user = UserEntity.fromRecord(userRecord);

      if (!user.isActive) {
        throw this.invalidRefreshToken();
      }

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
      const refreshTokenRecord = await this.refreshTokens.rotateToken(
        {
          currentTokenId: currentRefreshToken.id,
          nextTokenHash: refreshToken.tokenHash,
          nextExpiresAt: refreshToken.expiresAt,
        },
        options,
      );

      return {
        accessToken,
        profile,
        refreshTokenRecord,
        user: user.raw,
      };
    });

    await this.authProfileCache.set(session.profile);

    return {
      user: session.user,
      profile: session.profile,
      tokens: toAuthTokens(session.accessToken, refreshToken),
      refreshTokenRecord: session.refreshTokenRecord,
    };
  }

  private async findUserByRefreshToken(
    familyId: string,
    options: RepositoryOperationOptions,
  ): Promise<UserRecord> {
    const family = await this.refreshTokens.findFamilyById(familyId, options);

    if (!family) {
      throw this.invalidRefreshToken();
    }

    const user = await this.users.findById(family.userId, options);

    if (!user) {
      throw this.invalidRefreshToken();
    }

    return user;
  }

  private invalidRefreshToken(): IdentityError {
    return new IdentityError({
      code: IdentityErrorCodes.RefreshTokenInvalid,
      kind: 'unauthorized',
      message: 'Refresh token is invalid',
    });
  }
}
