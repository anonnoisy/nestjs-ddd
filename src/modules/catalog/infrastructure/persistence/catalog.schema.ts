import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  date,
  index,
  jsonb,
  PgEnum,
  pgEnum,
  pgTable,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import {
  createdAt,
  deletedAt,
  id,
  isNotDeleted,
  quantity,
  updatedAt,
} from '../../../../shared/infrastructure/database/schema-helpers';

export const skuStatusEnum: PgEnum<['active', 'inactive']> = pgEnum(
  'sku_status',
  ['active', 'inactive'],
);

export const uoms = pgTable(
  'uoms',
  {
    id: id(),
    code: varchar('code', { length: 32 }).notNull(),
    name: varchar('name', { length: 120 }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('uoms_code_unique')
      .on(table.code)
      .where(isNotDeleted(table.deletedAt)),
    index('uoms_deleted_at_idx').on(table.deletedAt),
  ],
);

export const skus = pgTable(
  'skus',
  {
    id: id(),
    code: varchar('code', { length: 80 }).notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    baseUomId: uuid('base_uom_id')
      .notNull()
      .references(() => uoms.id, { onDelete: 'restrict' }),
    requiresExpiry: boolean('requires_expiry').default(false).notNull(),
    status: skuStatusEnum('status').default('active').notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('skus_code_unique')
      .on(table.code)
      .where(isNotDeleted(table.deletedAt)),
    index('skus_base_uom_id_idx').on(table.baseUomId),
    index('skus_deleted_at_idx').on(table.deletedAt),
  ],
);

export const skuUomConversions = pgTable(
  'sku_uom_conversions',
  {
    id: id(),
    skuId: uuid('sku_id')
      .notNull()
      .references(() => skus.id, { onDelete: 'cascade' }),
    uomId: uuid('uom_id')
      .notNull()
      .references(() => uoms.id, { onDelete: 'restrict' }),
    quantityInBaseUom: quantity('quantity_in_base_uom').notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('sku_uom_conversions_active_unique')
      .on(table.skuId, table.uomId)
      .where(isNotDeleted(table.deletedAt)),
    index('sku_uom_conversions_deleted_at_idx').on(table.deletedAt),
    check(
      'sku_uom_conversions_quantity_positive_check',
      sql`${table.quantityInBaseUom} > 0`,
    ),
  ],
);

export const skuBarcodes = pgTable(
  'sku_barcodes',
  {
    id: id(),
    skuId: uuid('sku_id')
      .notNull()
      .references(() => skus.id, { onDelete: 'cascade' }),
    uomId: uuid('uom_id')
      .notNull()
      .references(() => uoms.id, { onDelete: 'restrict' }),
    barcode: varchar('barcode', { length: 120 }).notNull(),
    createdAt: createdAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('sku_barcodes_barcode_unique')
      .on(table.barcode)
      .where(isNotDeleted(table.deletedAt)),
    index('sku_barcodes_sku_id_idx').on(table.skuId),
    index('sku_barcodes_deleted_at_idx').on(table.deletedAt),
  ],
);

export const inventoryLots = pgTable(
  'inventory_lots',
  {
    id: id(),
    skuId: uuid('sku_id')
      .notNull()
      .references(() => skus.id, { onDelete: 'restrict' }),
    lotNumber: varchar('lot_number', { length: 120 }).notNull(),
    batchNumber: varchar('batch_number', { length: 120 }),
    expiryDate: date('expiry_date'),
    manufacturedDate: date('manufactured_date'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('inventory_lots_sku_lot_batch_expiry_unique')
      .on(table.skuId, table.lotNumber, table.batchNumber, table.expiryDate)
      .where(isNotDeleted(table.deletedAt)),
    index('inventory_lots_sku_id_idx').on(table.skuId),
    index('inventory_lots_expiry_date_idx').on(table.expiryDate),
    index('inventory_lots_deleted_at_idx').on(table.deletedAt),
  ],
);
