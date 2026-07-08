import { sql } from 'drizzle-orm';
import {
  check,
  date,
  index,
  integer,
  PgEnum,
  pgEnum,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import {
  inventoryLots,
  skus,
  uoms,
} from '../../../catalog/infrastructure/persistence/catalog.schema';
import { users } from '../../../identity/infrastructure/persistence/identity.schema';
import { stockBalances } from '../../../inventory/infrastructure/persistence/inventory.schema';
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

export const reservationStatusEnum: PgEnum<
  ['active', 'partially_picked', 'completed', 'released', 'expired']
> = pgEnum('reservation_status', [
  'active',
  'partially_picked',
  'completed',
  'released',
  'expired',
]);
export const outboundOrderStatusEnum: PgEnum<
  [
    'draft',
    'open',
    'allocated',
    'partially_picked',
    'picked',
    'shipped',
    'cancelled',
  ]
> = pgEnum('outbound_order_status', [
  'draft',
  'open',
  'allocated',
  'partially_picked',
  'picked',
  'shipped',
  'cancelled',
]);

export const outboundOrders = pgTable(
  'outbound_orders',
  {
    id: id(),
    warehouseId: uuid('warehouse_id')
      .notNull()
      .references(() => warehouses.id, { onDelete: 'restrict' }),
    orderNumber: varchar('order_number', { length: 80 }).notNull(),
    status: outboundOrderStatusEnum('status').default('draft').notNull(),
    requestedShipDate: date('requested_ship_date'),
    createdBy: uuid('created_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('outbound_orders_warehouse_order_number_unique')
      .on(table.warehouseId, table.orderNumber)
      .where(isNotDeleted(table.deletedAt)),
    index('outbound_orders_status_idx').on(table.status),
    index('outbound_orders_deleted_at_idx').on(table.deletedAt),
  ],
);

export const outboundOrderLines = pgTable(
  'outbound_order_lines',
  {
    id: id(),
    outboundOrderId: uuid('outbound_order_id')
      .notNull()
      .references(() => outboundOrders.id, { onDelete: 'cascade' }),
    lineNumber: integer('line_number').notNull(),
    skuId: uuid('sku_id')
      .notNull()
      .references(() => skus.id, { onDelete: 'restrict' }),
    orderedUomId: uuid('ordered_uom_id')
      .notNull()
      .references(() => uoms.id, { onDelete: 'restrict' }),
    orderedQuantity: quantity('ordered_quantity').notNull(),
    orderedQuantityBase: quantity('ordered_quantity_base').notNull(),
    allocatedQuantityBase: quantity('allocated_quantity_base')
      .default(0)
      .notNull(),
    pickedQuantityBase: quantity('picked_quantity_base').default(0).notNull(),
    shippedQuantityBase: quantity('shipped_quantity_base').default(0).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('outbound_order_lines_order_line_unique')
      .on(table.outboundOrderId, table.lineNumber)
      .where(isNotDeleted(table.deletedAt)),
    index('outbound_order_lines_sku_id_idx').on(table.skuId),
    index('outbound_order_lines_deleted_at_idx').on(table.deletedAt),
    check(
      'outbound_order_lines_ordered_quantity_positive_check',
      sql`${table.orderedQuantity} > 0`,
    ),
    check(
      'outbound_order_lines_ordered_quantity_base_positive_check',
      sql`${table.orderedQuantityBase} > 0`,
    ),
    check(
      'outbound_order_lines_allocated_non_negative_check',
      sql`${table.allocatedQuantityBase} >= 0`,
    ),
    check(
      'outbound_order_lines_picked_non_negative_check',
      sql`${table.pickedQuantityBase} >= 0`,
    ),
    check(
      'outbound_order_lines_shipped_non_negative_check',
      sql`${table.shippedQuantityBase} >= 0`,
    ),
    check(
      'outbound_order_lines_allocated_lte_ordered_check',
      sql`${table.allocatedQuantityBase} <= ${table.orderedQuantityBase}`,
    ),
    check(
      'outbound_order_lines_picked_lte_allocated_check',
      sql`${table.pickedQuantityBase} <= ${table.allocatedQuantityBase}`,
    ),
    check(
      'outbound_order_lines_shipped_lte_picked_check',
      sql`${table.shippedQuantityBase} <= ${table.pickedQuantityBase}`,
    ),
  ],
);

export const stockReservations = pgTable(
  'stock_reservations',
  {
    id: id(),
    outboundOrderId: uuid('outbound_order_id')
      .notNull()
      .references(() => outboundOrders.id, { onDelete: 'cascade' }),
    status: reservationStatusEnum('status').default('active').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    createdBy: uuid('created_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    index('stock_reservations_outbound_order_id_idx').on(table.outboundOrderId),
    index('stock_reservations_status_idx').on(table.status),
    index('stock_reservations_deleted_at_idx').on(table.deletedAt),
  ],
);

export const stockReservationLines = pgTable(
  'stock_reservation_lines',
  {
    id: id(),
    reservationId: uuid('reservation_id')
      .notNull()
      .references(() => stockReservations.id, { onDelete: 'cascade' }),
    outboundOrderLineId: uuid('outbound_order_line_id')
      .notNull()
      .references(() => outboundOrderLines.id, { onDelete: 'cascade' }),
    stockBalanceId: uuid('stock_balance_id')
      .notNull()
      .references(() => stockBalances.id, { onDelete: 'restrict' }),
    skuId: uuid('sku_id')
      .notNull()
      .references(() => skus.id, { onDelete: 'restrict' }),
    lotId: uuid('lot_id')
      .notNull()
      .references(() => inventoryLots.id, { onDelete: 'restrict' }),
    locationId: uuid('location_id')
      .notNull()
      .references(() => warehouseLocations.id, { onDelete: 'restrict' }),
    quantityBase: quantity('quantity_base').notNull(),
    pickedQuantityBase: quantity('picked_quantity_base').default(0).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    index('stock_reservation_lines_reservation_id_idx').on(table.reservationId),
    index('stock_reservation_lines_stock_balance_id_idx').on(
      table.stockBalanceId,
    ),
    index('stock_reservation_lines_deleted_at_idx').on(table.deletedAt),
    check(
      'stock_reservation_lines_quantity_positive_check',
      sql`${table.quantityBase} > 0`,
    ),
    check(
      'stock_reservation_lines_picked_non_negative_check',
      sql`${table.pickedQuantityBase} >= 0`,
    ),
    check(
      'stock_reservation_lines_picked_lte_quantity_check',
      sql`${table.pickedQuantityBase} <= ${table.quantityBase}`,
    ),
  ],
);
