import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  jsonb,
  PgEnum,
  pgEnum,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import {
  inventoryLots,
  skus,
} from '../../../catalog/infrastructure/persistence/catalog.schema';
import { users } from '../../../identity/infrastructure/persistence/identity.schema';
import {
  warehouseLocations,
  warehouses,
} from '../../../warehouse/infrastructure/persistence/warehouse.schema';
import {
  createdAt,
  deletedAt,
  id,
  isNotDeleted,
  quantity,
  updatedAt,
} from '../../../../shared/infrastructure/database/schema-helpers';

export const stockStatusEnum: PgEnum<
  ['available', 'quarantine', 'hold', 'damaged', 'expired', 'in_transit']
> = pgEnum('stock_status', [
  'available',
  'quarantine',
  'hold',
  'damaged',
  'expired',
  'in_transit',
]);
export const stockMovementTypeEnum: PgEnum<
  [
    'receive',
    'putaway',
    'transfer',
    'reserve',
    'release_reservation',
    'pick',
    'ship',
    'adjustment_in',
    'adjustment_out',
    'cycle_count_adjustment',
  ]
> = pgEnum('stock_movement_type', [
  'receive',
  'putaway',
  'transfer',
  'reserve',
  'release_reservation',
  'pick',
  'ship',
  'adjustment_in',
  'adjustment_out',
  'cycle_count_adjustment',
]);
export const stockReferenceTypeEnum: PgEnum<
  [
    'inbound_order',
    'outbound_order',
    'reservation',
    'transfer',
    'adjustment',
    'cycle_count',
  ]
> = pgEnum('stock_reference_type', [
  'inbound_order',
  'outbound_order',
  'reservation',
  'transfer',
  'adjustment',
  'cycle_count',
]);

export const stockBalances = pgTable(
  'stock_balances',
  {
    id: id(),
    warehouseId: uuid('warehouse_id')
      .notNull()
      .references(() => warehouses.id, { onDelete: 'restrict' }),
    locationId: uuid('location_id')
      .notNull()
      .references(() => warehouseLocations.id, { onDelete: 'restrict' }),
    skuId: uuid('sku_id')
      .notNull()
      .references(() => skus.id, { onDelete: 'restrict' }),
    lotId: uuid('lot_id')
      .notNull()
      .references(() => inventoryLots.id, { onDelete: 'restrict' }),
    stockStatus: stockStatusEnum('stock_status').default('available').notNull(),
    quantityBase: quantity('quantity_base').default(0).notNull(),
    reservedQuantityBase: quantity('reserved_quantity_base')
      .default(0)
      .notNull(),
    version: integer('version').default(1).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('stock_balances_unique_key')
      .on(
        table.warehouseId,
        table.locationId,
        table.skuId,
        table.lotId,
        table.stockStatus,
      )
      .where(isNotDeleted(table.deletedAt)),
    index('stock_balances_sku_lot_idx').on(table.skuId, table.lotId),
    index('stock_balances_location_idx').on(table.locationId),
    index('stock_balances_deleted_at_idx').on(table.deletedAt),
    check(
      'stock_balances_quantity_non_negative_check',
      sql`${table.quantityBase} >= 0`,
    ),
    check(
      'stock_balances_reserved_non_negative_check',
      sql`${table.reservedQuantityBase} >= 0`,
    ),
    check(
      'stock_balances_reserved_lte_quantity_check',
      sql`${table.reservedQuantityBase} <= ${table.quantityBase}`,
    ),
    check('stock_balances_version_positive_check', sql`${table.version} > 0`),
  ],
);

export const stockMovements = pgTable(
  'stock_movements',
  {
    id: id(),
    warehouseId: uuid('warehouse_id')
      .notNull()
      .references(() => warehouses.id, { onDelete: 'restrict' }),
    fromLocationId: uuid('from_location_id').references(
      () => warehouseLocations.id,
      { onDelete: 'restrict' },
    ),
    toLocationId: uuid('to_location_id').references(
      () => warehouseLocations.id,
      {
        onDelete: 'restrict',
      },
    ),
    skuId: uuid('sku_id')
      .notNull()
      .references(() => skus.id, { onDelete: 'restrict' }),
    lotId: uuid('lot_id')
      .notNull()
      .references(() => inventoryLots.id, { onDelete: 'restrict' }),
    stockStatus: stockStatusEnum('stock_status').default('available').notNull(),
    quantityBase: quantity('quantity_base').notNull(),
    movementType: stockMovementTypeEnum('movement_type').notNull(),
    referenceType: stockReferenceTypeEnum('reference_type').notNull(),
    referenceId: uuid('reference_id').notNull(),
    occurredAt: timestamp('occurred_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    createdBy: uuid('created_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    metadata: jsonb('metadata').$type<Record<string, unknown>>(),
    createdAt: createdAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    index('stock_movements_reference_idx').on(
      table.referenceType,
      table.referenceId,
    ),
    index('stock_movements_sku_lot_idx').on(table.skuId, table.lotId),
    index('stock_movements_occurred_at_idx').on(table.occurredAt),
    index('stock_movements_deleted_at_idx').on(table.deletedAt),
    check(
      'stock_movements_quantity_positive_check',
      sql`${table.quantityBase} > 0`,
    ),
  ],
);
