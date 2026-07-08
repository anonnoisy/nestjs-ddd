import { sql } from 'drizzle-orm';
import { AnyPgColumn, numeric, timestamp, uuid } from 'drizzle-orm/pg-core';
import { v7 as uuidv7 } from 'uuid';

export const id = () => uuid('id').$defaultFn(uuidv7).primaryKey();

export const createdAt = () =>
  timestamp('created_at', { withTimezone: true }).defaultNow().notNull();

export const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true }).defaultNow().notNull();

export const deletedAt = () => timestamp('deleted_at', { withTimezone: true });

export const quantity = (name: string) =>
  numeric(name, { precision: 18, scale: 4, mode: 'number' });

export const isNotDeleted = (column: AnyPgColumn) => sql`${column} is null`;
