import { RepositoryOperationOptions } from '../../../../shared/application/unit-of-work';
import {
  RefreshTokenFamilyRecord,
  RefreshTokenRecord,
} from '../types/identity.types';

export interface CreateRefreshTokenFamilyInput {
  userId: string;
  userAgent?: string;
  ipAddress?: string;
}

export interface CreateRefreshTokenInput {
  familyId: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface RotateRefreshTokenInput {
  currentTokenId: string;
  nextTokenHash: string;
  nextExpiresAt: Date;
}

export interface RevokeRefreshTokenFamilyInput {
  familyId: string;
  revokedAt: Date;
}

export interface RefreshTokenRepository {
  createFamily(
    input: CreateRefreshTokenFamilyInput,
    options?: RepositoryOperationOptions,
  ): Promise<RefreshTokenFamilyRecord>;
  createToken(
    input: CreateRefreshTokenInput,
    options?: RepositoryOperationOptions,
  ): Promise<RefreshTokenRecord>;
  findFamilyById(
    id: string,
    options?: RepositoryOperationOptions,
  ): Promise<RefreshTokenFamilyRecord | null>;
  findActiveTokenByHash(
    tokenHash: string,
    options?: RepositoryOperationOptions,
  ): Promise<RefreshTokenRecord | null>;
  rotateToken(
    input: RotateRefreshTokenInput,
    options?: RepositoryOperationOptions,
  ): Promise<RefreshTokenRecord>;
  revokeFamily(
    input: RevokeRefreshTokenFamilyInput,
    options?: RepositoryOperationOptions,
  ): Promise<void>;
}
