export interface TransactionContext {
  readonly db: unknown;
}

export interface RepositoryOperationOptions {
  readonly transaction?: TransactionContext;
}

export interface UnitOfWork {
  transaction<T>(
    handler: (context: TransactionContext) => Promise<T>,
  ): Promise<T>;
}

export const UNIT_OF_WORK = Symbol('UNIT_OF_WORK');
