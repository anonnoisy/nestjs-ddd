import { sql } from 'drizzle-orm';
import {
  check,
  foreignKey,
  index,
  integer,
  PgEnum,
  pgEnum,
  pgTable,
  text,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import {
  createdAt,
  deletedAt,
  id,
  isNotDeleted,
  updatedAt,
} from '../../../../shared/infrastructure/database/schema-helpers';

export const warehouseStatusEnum: PgEnum<['active', 'inactive']> = pgEnum(
  'warehouse_status',
  ['active', 'inactive'],
);
export const warehouseLocationTypeEnum: PgEnum<
  [
    'zone',
    'aisle',
    'rack',
    'bin',
    'receiving',
    'storage',
    'picking',
    'packing',
    'shipping',
    'staging',
    'quarantine',
  ]
> = pgEnum('warehouse_location_type', [
  'zone',
  'aisle',
  'rack',
  'bin',
  'receiving',
  'storage',
  'picking',
  'packing',
  'shipping',
  'staging',
  'quarantine',
]);
export const warehouseLocationStatusEnum: PgEnum<['active', 'inactive']> =
  pgEnum('warehouse_location_status', ['active', 'inactive']);

export const warehouses = pgTable(
  'warehouses',
  {
    id: id(),
    code: varchar('code', { length: 64 }).notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    status: warehouseStatusEnum('status').default('active').notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('warehouses_code_unique')
      .on(table.code)
      .where(isNotDeleted(table.deletedAt)),
    index('warehouses_deleted_at_idx').on(table.deletedAt),
  ],
);

export const warehouseLocations = pgTable(
  'warehouse_locations',
  {
    id: id(),
    warehouseId: uuid('warehouse_id')
      .notNull()
      .references(() => warehouses.id, { onDelete: 'cascade' }),
    parentId: uuid('parent_id'),
    code: varchar('code', { length: 80 }).notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    type: warehouseLocationTypeEnum('type').notNull(),
    path: text('path').notNull(),
    depth: integer('depth').notNull(),
    status: warehouseLocationStatusEnum('status').default('active').notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('warehouse_locations_warehouse_code_unique')
      .on(table.warehouseId, table.code)
      .where(isNotDeleted(table.deletedAt)),
    index('warehouse_locations_parent_id_idx').on(table.parentId),
    index('warehouse_locations_type_idx').on(table.type),
    index('warehouse_locations_deleted_at_idx').on(table.deletedAt),
    foreignKey({
      name: 'warehouse_locations_parent_id_fk',
      columns: [table.parentId],
      foreignColumns: [table.id],
    }).onDelete('restrict'),
    check('warehouse_locations_depth_check', sql`${table.depth} >= 0`),
  ],
);
