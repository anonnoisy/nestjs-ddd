import { sql } from 'drizzle-orm';
import {
  check,
  date,
  index,
  integer,
  PgEnum,
  pgEnum,
  pgTable,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import {
  skus,
  uoms,
} from '../../../catalog/infrastructure/persistence/catalog.schema';
import { users } from '../../../identity/infrastructure/persistence/identity.schema';
import { warehouses } from '../../../warehouse/infrastructure/persistence/warehouse.schema';
import {
  createdAt,
  deletedAt,
  id,
  isNotDeleted,
  quantity,
  updatedAt,
} from '../../../../shared/infrastructure/database/schema-helpers';

export const inboundOrderStatusEnum: PgEnum<
  ['draft', 'open', 'partially_received', 'received', 'completed', 'cancelled']
> = pgEnum('inbound_order_status', [
  'draft',
  'open',
  'partially_received',
  'received',
  'completed',
  'cancelled',
]);

export const inboundOrders = pgTable(
  'inbound_orders',
  {
    id: id(),
    warehouseId: uuid('warehouse_id')
      .notNull()
      .references(() => warehouses.id, { onDelete: 'restrict' }),
    orderNumber: varchar('order_number', { length: 80 }).notNull(),
    status: inboundOrderStatusEnum('status').default('draft').notNull(),
    expectedArrivalDate: date('expected_arrival_date'),
    createdBy: uuid('created_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('inbound_orders_warehouse_order_number_unique')
      .on(table.warehouseId, table.orderNumber)
      .where(isNotDeleted(table.deletedAt)),
    index('inbound_orders_status_idx').on(table.status),
    index('inbound_orders_deleted_at_idx').on(table.deletedAt),
  ],
);

export const inboundOrderLines = pgTable(
  'inbound_order_lines',
  {
    id: id(),
    inboundOrderId: uuid('inbound_order_id')
      .notNull()
      .references(() => inboundOrders.id, { onDelete: 'cascade' }),
    lineNumber: integer('line_number').notNull(),
    skuId: uuid('sku_id')
      .notNull()
      .references(() => skus.id, { onDelete: 'restrict' }),
    expectedUomId: uuid('expected_uom_id')
      .notNull()
      .references(() => uoms.id, { onDelete: 'restrict' }),
    expectedQuantity: quantity('expected_quantity').notNull(),
    expectedQuantityBase: quantity('expected_quantity_base').notNull(),
    receivedQuantityBase: quantity('received_quantity_base')
      .default(0)
      .notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('inbound_order_lines_order_line_unique')
      .on(table.inboundOrderId, table.lineNumber)
      .where(isNotDeleted(table.deletedAt)),
    index('inbound_order_lines_sku_id_idx').on(table.skuId),
    index('inbound_order_lines_deleted_at_idx').on(table.deletedAt),
    check(
      'inbound_order_lines_expected_quantity_positive_check',
      sql`${table.expectedQuantity} > 0`,
    ),
    check(
      'inbound_order_lines_expected_quantity_base_positive_check',
      sql`${table.expectedQuantityBase} > 0`,
    ),
    check(
      'inbound_order_lines_received_non_negative_check',
      sql`${table.receivedQuantityBase} >= 0`,
    ),
  ],
);
