import { TransactionContext } from '../../application/unit-of-work';
import { Database, DatabaseTransaction } from './database.types';

export type DatabaseExecutor = Database | DatabaseTransaction;

export function getDatabaseExecutor(
  db: Database,
  context?: TransactionContext,
): DatabaseExecutor {
  return context ? (context.db as DatabaseExecutor) : db;
}
