import { Inject, Injectable } from '@nestjs/common';
import {
  UNIT_OF_WORK,
  UnitOfWork,
} from '../../../../shared/application/unit-of-work';
import { REFRESH_TOKEN_REPOSITORY } from '../ports/identity-port.tokens';
import { RefreshTokenRepository } from '../ports/refresh-token.repository';
import { AuthProfileCacheService } from '../services/auth-profile-cache.service';

export interface LogoutInput {
  userId: string;
  refreshTokenFamilyId: string;
}

@Injectable()
export class LogoutUseCase {
  constructor(
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly authProfileCache: AuthProfileCacheService,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(input: LogoutInput): Promise<void> {
    await this.unitOfWork.transaction(async (transaction) => {
      await this.refreshTokens.revokeFamily(
        {
          familyId: input.refreshTokenFamilyId,
          revokedAt: new Date(),
        },
        { transaction },
      );
    });

    await this.authProfileCache.delete(input.userId);
  }
}
