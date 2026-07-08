import { Inject, Injectable } from '@nestjs/common';
import {
  PERMISSION_REPOSITORY,
  USER_REPOSITORY,
} from '../ports/identity-port.tokens';
import { PermissionRepository } from '../ports/permission.repository';
import { UserRepository } from '../ports/user.repository';
import { AuthProfileCacheService } from '../services/auth-profile-cache.service';
import { AuthProfile } from '../types/identity.types';
import { UserEntity } from '../../domain/entities/user.entity';
import { IdentityErrorCodes } from '../../domain/errors/identity-error-codes';
import { IdentityError } from '../../domain/errors/identity.error';
import { PermissionSet } from '../../domain/value-objects/permission-set';

export interface GetAuthProfileInput {
  userId: string;
}

@Injectable()
export class GetAuthProfileUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PERMISSION_REPOSITORY)
    private readonly permissions: PermissionRepository,
    private readonly authProfileCache: AuthProfileCacheService,
  ) {}

  async execute(input: GetAuthProfileInput): Promise<AuthProfile> {
    const cachedProfile = await this.authProfileCache.get(input.userId);

    if (cachedProfile) {
      return cachedProfile;
    }

    const userRecord = await this.users.findById(input.userId);

    if (!userRecord) {
      throw new IdentityError({
        code: IdentityErrorCodes.UserNotFound,
        kind: 'not_found',
        message: 'User not found',
      });
    }

    const user = UserEntity.fromRecord(userRecord);

    if (!user.isActive) {
      throw new IdentityError({
        code: IdentityErrorCodes.UserNotFound,
        kind: 'not_found',
        message: 'User not found',
      });
    }

    const permissionCodes =
      await this.permissions.findEffectivePermissionCodesByUserId(user.id);
    const profile = user.toAuthProfile(PermissionSet.from(permissionCodes));

    await this.authProfileCache.set(profile);

    return profile;
  }
}
