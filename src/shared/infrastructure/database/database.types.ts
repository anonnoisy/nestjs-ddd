import { NodePgDatabase, NodePgTransaction } from 'drizzle-orm/node-postgres';

export type Database = NodePgDatabase;
export type DatabaseTransaction = NodePgTransaction<Record<string, never>>;
