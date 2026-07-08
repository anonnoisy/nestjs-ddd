import { RepositoryOperationOptions } from '../../../../shared/application/unit-of-work';

export interface PermissionRepository {
  findEffectivePermissionCodesByUserId(
    userId: string,
    options?: RepositoryOperationOptions,
  ): Promise<string[]>;
}
