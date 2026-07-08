import { RepositoryOperationOptions } from '../../../../shared/application/unit-of-work';
import { OAuthProvider } from '../../infrastructure/oauth/oauth-provider.types';
import { UserRecord } from '../types/identity.types';

export interface FindByOAuthAccountInput {
  provider: OAuthProvider;
  providerUserId: string;
}

export interface CreateUserInput {
  type: string;
  name: string;
  email: string;
  passwordHash?: string;
  picture?: string;
  emailVerifiedAt?: Date;
}

export interface UserRepository {
  create(
    input: CreateUserInput,
    options?: RepositoryOperationOptions,
  ): Promise<UserRecord>;
  findById(
    id: string,
    options?: RepositoryOperationOptions,
  ): Promise<UserRecord | null>;
  findByEmail(
    email: string,
    options?: RepositoryOperationOptions,
  ): Promise<UserRecord | null>;
  findByOAuthAccount(
    input: FindByOAuthAccountInput,
    options?: RepositoryOperationOptions,
  ): Promise<UserRecord | null>;
}
