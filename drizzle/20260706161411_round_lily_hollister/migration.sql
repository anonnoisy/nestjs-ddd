CREATE TYPE "permission_effect" AS ENUM('grant', 'revoke');--> statement-breakpoint
CREATE TYPE "refresh_token_status" AS ENUM('active', 'revoked', 'rotated', 'expired');--> statement-breakpoint
CREATE TYPE "user_status" AS ENUM('active', 'inactive');--> statement-breakpoint
CREATE TYPE "warehouse_location_status" AS ENUM('active', 'inactive');--> statement-breakpoint
CREATE TYPE "warehouse_location_type" AS ENUM('zone', 'aisle', 'rack', 'bin', 'receiving', 'storage', 'picking', 'packing', 'shipping', 'staging', 'quarantine');--> statement-breakpoint
CREATE TYPE "warehouse_status" AS ENUM('active', 'inactive');--> statement-breakpoint
CREATE TYPE "sku_status" AS ENUM('active', 'inactive');--> statement-breakpoint
CREATE TYPE "stock_movement_type" AS ENUM('receive', 'putaway', 'transfer', 'reserve', 'release_reservation', 'pick', 'ship', 'adjustment_in', 'adjustment_out', 'cycle_count_adjustment');--> statement-breakpoint
CREATE TYPE "stock_reference_type" AS ENUM('inbound_order', 'outbound_order', 'reservation', 'transfer', 'adjustment', 'cycle_count');--> statement-breakpoint
CREATE TYPE "stock_status" AS ENUM('available', 'quarantine', 'hold', 'damaged', 'expired', 'in_transit');--> statement-breakpoint
CREATE TYPE "inbound_order_status" AS ENUM('draft', 'open', 'partially_received', 'received', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "outbound_order_status" AS ENUM('draft', 'open', 'allocated', 'partially_picked', 'picked', 'shipped', 'cancelled');--> statement-breakpoint
CREATE TYPE "reservation_status" AS ENUM('active', 'partially_picked', 'completed', 'released', 'expired');--> statement-breakpoint
CREATE TABLE "permissions" (
	"id" uuid PRIMARY KEY,
	"code" varchar(120) NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "refresh_token_families" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"user_agent" text,
	"ip_address" varchar(64),
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "refresh_tokens" (
	"id" uuid PRIMARY KEY,
	"family_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"status" "refresh_token_status" DEFAULT 'active'::"refresh_token_status" NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"replaced_by_token_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "role_permissions" (
	"id" uuid PRIMARY KEY,
	"role_id" uuid NOT NULL,
	"permission_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"id" uuid PRIMARY KEY,
	"code" varchar(80) NOT NULL,
	"name" varchar(120) NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "user_permissions" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"permission_id" uuid NOT NULL,
	"effect" "permission_effect" DEFAULT 'grant'::"permission_effect" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "user_roles" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "user_warehouses" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"warehouse_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY,
	"type" varchar(32) NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password_hash" text NOT NULL,
	"email_verified_at" timestamp with time zone,
	"picture" text,
	"status" "user_status" DEFAULT 'active'::"user_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "warehouse_locations" (
	"id" uuid PRIMARY KEY,
	"warehouse_id" uuid NOT NULL,
	"parent_id" uuid,
	"code" varchar(80) NOT NULL,
	"name" varchar(255) NOT NULL,
	"type" "warehouse_location_type" NOT NULL,
	"path" text NOT NULL,
	"depth" integer NOT NULL,
	"status" "warehouse_location_status" DEFAULT 'active'::"warehouse_location_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "warehouse_locations_depth_check" CHECK ("depth" >= 0)
);
--> statement-breakpoint
CREATE TABLE "warehouses" (
	"id" uuid PRIMARY KEY,
	"code" varchar(64) NOT NULL,
	"name" varchar(255) NOT NULL,
	"status" "warehouse_status" DEFAULT 'active'::"warehouse_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "inventory_lots" (
	"id" uuid PRIMARY KEY,
	"sku_id" uuid NOT NULL,
	"lot_number" varchar(120) NOT NULL,
	"batch_number" varchar(120),
	"expiry_date" date,
	"manufactured_date" date,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "sku_barcodes" (
	"id" uuid PRIMARY KEY,
	"sku_id" uuid NOT NULL,
	"uom_id" uuid NOT NULL,
	"barcode" varchar(120) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "sku_uom_conversions" (
	"id" uuid PRIMARY KEY,
	"sku_id" uuid NOT NULL,
	"uom_id" uuid NOT NULL,
	"quantity_in_base_uom" numeric(18,4) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "sku_uom_conversions_quantity_positive_check" CHECK ("quantity_in_base_uom" > 0)
);
--> statement-breakpoint
CREATE TABLE "skus" (
	"id" uuid PRIMARY KEY,
	"code" varchar(80) NOT NULL,
	"name" varchar(255) NOT NULL,
	"base_uom_id" uuid NOT NULL,
	"requires_expiry" boolean DEFAULT false NOT NULL,
	"status" "sku_status" DEFAULT 'active'::"sku_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "uoms" (
	"id" uuid PRIMARY KEY,
	"code" varchar(32) NOT NULL,
	"name" varchar(120) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "stock_balances" (
	"id" uuid PRIMARY KEY,
	"warehouse_id" uuid NOT NULL,
	"location_id" uuid NOT NULL,
	"sku_id" uuid NOT NULL,
	"lot_id" uuid NOT NULL,
	"stock_status" "stock_status" DEFAULT 'available'::"stock_status" NOT NULL,
	"quantity_base" numeric(18,4) DEFAULT '0' NOT NULL,
	"reserved_quantity_base" numeric(18,4) DEFAULT '0' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "stock_balances_quantity_non_negative_check" CHECK ("quantity_base" >= 0),
	CONSTRAINT "stock_balances_reserved_non_negative_check" CHECK ("reserved_quantity_base" >= 0),
	CONSTRAINT "stock_balances_reserved_lte_quantity_check" CHECK ("reserved_quantity_base" <= "quantity_base"),
	CONSTRAINT "stock_balances_version_positive_check" CHECK ("version" > 0)
);
--> statement-breakpoint
CREATE TABLE "stock_movements" (
	"id" uuid PRIMARY KEY,
	"warehouse_id" uuid NOT NULL,
	"from_location_id" uuid,
	"to_location_id" uuid,
	"sku_id" uuid NOT NULL,
	"lot_id" uuid NOT NULL,
	"stock_status" "stock_status" DEFAULT 'available'::"stock_status" NOT NULL,
	"quantity_base" numeric(18,4) NOT NULL,
	"movement_type" "stock_movement_type" NOT NULL,
	"reference_type" "stock_reference_type" NOT NULL,
	"reference_id" uuid NOT NULL,
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "stock_movements_quantity_positive_check" CHECK ("quantity_base" > 0)
);
--> statement-breakpoint
CREATE TABLE "inbound_order_lines" (
	"id" uuid PRIMARY KEY,
	"inbound_order_id" uuid NOT NULL,
	"line_number" integer NOT NULL,
	"sku_id" uuid NOT NULL,
	"expected_uom_id" uuid NOT NULL,
	"expected_quantity" numeric(18,4) NOT NULL,
	"expected_quantity_base" numeric(18,4) NOT NULL,
	"received_quantity_base" numeric(18,4) DEFAULT '0' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "inbound_order_lines_expected_quantity_positive_check" CHECK ("expected_quantity" > 0),
	CONSTRAINT "inbound_order_lines_expected_quantity_base_positive_check" CHECK ("expected_quantity_base" > 0),
	CONSTRAINT "inbound_order_lines_received_non_negative_check" CHECK ("received_quantity_base" >= 0)
);
--> statement-breakpoint
CREATE TABLE "inbound_orders" (
	"id" uuid PRIMARY KEY,
	"warehouse_id" uuid NOT NULL,
	"order_number" varchar(80) NOT NULL,
	"status" "inbound_order_status" DEFAULT 'draft'::"inbound_order_status" NOT NULL,
	"expected_arrival_date" date,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "outbound_order_lines" (
	"id" uuid PRIMARY KEY,
	"outbound_order_id" uuid NOT NULL,
	"line_number" integer NOT NULL,
	"sku_id" uuid NOT NULL,
	"ordered_uom_id" uuid NOT NULL,
	"ordered_quantity" numeric(18,4) NOT NULL,
	"ordered_quantity_base" numeric(18,4) NOT NULL,
	"allocated_quantity_base" numeric(18,4) DEFAULT '0' NOT NULL,
	"picked_quantity_base" numeric(18,4) DEFAULT '0' NOT NULL,
	"shipped_quantity_base" numeric(18,4) DEFAULT '0' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "outbound_order_lines_ordered_quantity_positive_check" CHECK ("ordered_quantity" > 0),
	CONSTRAINT "outbound_order_lines_ordered_quantity_base_positive_check" CHECK ("ordered_quantity_base" > 0),
	CONSTRAINT "outbound_order_lines_allocated_non_negative_check" CHECK ("allocated_quantity_base" >= 0),
	CONSTRAINT "outbound_order_lines_picked_non_negative_check" CHECK ("picked_quantity_base" >= 0),
	CONSTRAINT "outbound_order_lines_shipped_non_negative_check" CHECK ("shipped_quantity_base" >= 0),
	CONSTRAINT "outbound_order_lines_allocated_lte_ordered_check" CHECK ("allocated_quantity_base" <= "ordered_quantity_base"),
	CONSTRAINT "outbound_order_lines_picked_lte_allocated_check" CHECK ("picked_quantity_base" <= "allocated_quantity_base"),
	CONSTRAINT "outbound_order_lines_shipped_lte_picked_check" CHECK ("shipped_quantity_base" <= "picked_quantity_base")
);
--> statement-breakpoint
CREATE TABLE "outbound_orders" (
	"id" uuid PRIMARY KEY,
	"warehouse_id" uuid NOT NULL,
	"order_number" varchar(80) NOT NULL,
	"status" "outbound_order_status" DEFAULT 'draft'::"outbound_order_status" NOT NULL,
	"requested_ship_date" date,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "stock_reservation_lines" (
	"id" uuid PRIMARY KEY,
	"reservation_id" uuid NOT NULL,
	"outbound_order_line_id" uuid NOT NULL,
	"stock_balance_id" uuid NOT NULL,
	"sku_id" uuid NOT NULL,
	"lot_id" uuid NOT NULL,
	"location_id" uuid NOT NULL,
	"quantity_base" numeric(18,4) NOT NULL,
	"picked_quantity_base" numeric(18,4) DEFAULT '0' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "stock_reservation_lines_quantity_positive_check" CHECK ("quantity_base" > 0),
	CONSTRAINT "stock_reservation_lines_picked_non_negative_check" CHECK ("picked_quantity_base" >= 0),
	CONSTRAINT "stock_reservation_lines_picked_lte_quantity_check" CHECK ("picked_quantity_base" <= "quantity_base")
);
--> statement-breakpoint
CREATE TABLE "stock_reservations" (
	"id" uuid PRIMARY KEY,
	"outbound_order_id" uuid NOT NULL,
	"status" "reservation_status" DEFAULT 'active'::"reservation_status" NOT NULL,
	"expires_at" timestamp with time zone,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE UNIQUE INDEX "permissions_code_unique" ON "permissions" ("code") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "permissions_deleted_at_idx" ON "permissions" ("deleted_at");--> statement-breakpoint
CREATE INDEX "refresh_token_families_user_id_idx" ON "refresh_token_families" ("user_id");--> statement-breakpoint
CREATE INDEX "refresh_token_families_deleted_at_idx" ON "refresh_token_families" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "refresh_tokens_token_hash_unique" ON "refresh_tokens" ("token_hash") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "refresh_tokens_family_id_idx" ON "refresh_tokens" ("family_id");--> statement-breakpoint
CREATE INDEX "refresh_tokens_status_idx" ON "refresh_tokens" ("status");--> statement-breakpoint
CREATE INDEX "refresh_tokens_deleted_at_idx" ON "refresh_tokens" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "role_permissions_active_unique" ON "role_permissions" ("role_id","permission_id") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "role_permissions_deleted_at_idx" ON "role_permissions" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "roles_code_unique" ON "roles" ("code") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "roles_deleted_at_idx" ON "roles" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "user_permissions_active_unique" ON "user_permissions" ("user_id","permission_id") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "user_permissions_deleted_at_idx" ON "user_permissions" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "user_roles_active_unique" ON "user_roles" ("user_id","role_id") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "user_roles_deleted_at_idx" ON "user_roles" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "user_warehouses_active_unique" ON "user_warehouses" ("user_id","warehouse_id") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "user_warehouses_deleted_at_idx" ON "user_warehouses" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_unique" ON "users" ("email") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "users_status_idx" ON "users" ("status");--> statement-breakpoint
CREATE INDEX "users_deleted_at_idx" ON "users" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "warehouse_locations_warehouse_code_unique" ON "warehouse_locations" ("warehouse_id","code") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "warehouse_locations_parent_id_idx" ON "warehouse_locations" ("parent_id");--> statement-breakpoint
CREATE INDEX "warehouse_locations_type_idx" ON "warehouse_locations" ("type");--> statement-breakpoint
CREATE INDEX "warehouse_locations_deleted_at_idx" ON "warehouse_locations" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "warehouses_code_unique" ON "warehouses" ("code") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "warehouses_deleted_at_idx" ON "warehouses" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "inventory_lots_sku_lot_batch_expiry_unique" ON "inventory_lots" ("sku_id","lot_number","batch_number","expiry_date") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "inventory_lots_sku_id_idx" ON "inventory_lots" ("sku_id");--> statement-breakpoint
CREATE INDEX "inventory_lots_expiry_date_idx" ON "inventory_lots" ("expiry_date");--> statement-breakpoint
CREATE INDEX "inventory_lots_deleted_at_idx" ON "inventory_lots" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "sku_barcodes_barcode_unique" ON "sku_barcodes" ("barcode") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "sku_barcodes_sku_id_idx" ON "sku_barcodes" ("sku_id");--> statement-breakpoint
CREATE INDEX "sku_barcodes_deleted_at_idx" ON "sku_barcodes" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "sku_uom_conversions_active_unique" ON "sku_uom_conversions" ("sku_id","uom_id") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "sku_uom_conversions_deleted_at_idx" ON "sku_uom_conversions" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "skus_code_unique" ON "skus" ("code") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "skus_base_uom_id_idx" ON "skus" ("base_uom_id");--> statement-breakpoint
CREATE INDEX "skus_deleted_at_idx" ON "skus" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uoms_code_unique" ON "uoms" ("code") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "uoms_deleted_at_idx" ON "uoms" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "stock_balances_unique_key" ON "stock_balances" ("warehouse_id","location_id","sku_id","lot_id","stock_status") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "stock_balances_sku_lot_idx" ON "stock_balances" ("sku_id","lot_id");--> statement-breakpoint
CREATE INDEX "stock_balances_location_idx" ON "stock_balances" ("location_id");--> statement-breakpoint
CREATE INDEX "stock_balances_deleted_at_idx" ON "stock_balances" ("deleted_at");--> statement-breakpoint
CREATE INDEX "stock_movements_reference_idx" ON "stock_movements" ("reference_type","reference_id");--> statement-breakpoint
CREATE INDEX "stock_movements_sku_lot_idx" ON "stock_movements" ("sku_id","lot_id");--> statement-breakpoint
CREATE INDEX "stock_movements_occurred_at_idx" ON "stock_movements" ("occurred_at");--> statement-breakpoint
CREATE INDEX "stock_movements_deleted_at_idx" ON "stock_movements" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "inbound_order_lines_order_line_unique" ON "inbound_order_lines" ("inbound_order_id","line_number") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "inbound_order_lines_sku_id_idx" ON "inbound_order_lines" ("sku_id");--> statement-breakpoint
CREATE INDEX "inbound_order_lines_deleted_at_idx" ON "inbound_order_lines" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "inbound_orders_warehouse_order_number_unique" ON "inbound_orders" ("warehouse_id","order_number") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "inbound_orders_status_idx" ON "inbound_orders" ("status");--> statement-breakpoint
CREATE INDEX "inbound_orders_deleted_at_idx" ON "inbound_orders" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "outbound_order_lines_order_line_unique" ON "outbound_order_lines" ("outbound_order_id","line_number") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "outbound_order_lines_sku_id_idx" ON "outbound_order_lines" ("sku_id");--> statement-breakpoint
CREATE INDEX "outbound_order_lines_deleted_at_idx" ON "outbound_order_lines" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "outbound_orders_warehouse_order_number_unique" ON "outbound_orders" ("warehouse_id","order_number") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "outbound_orders_status_idx" ON "outbound_orders" ("status");--> statement-breakpoint
CREATE INDEX "outbound_orders_deleted_at_idx" ON "outbound_orders" ("deleted_at");--> statement-breakpoint
CREATE INDEX "stock_reservation_lines_reservation_id_idx" ON "stock_reservation_lines" ("reservation_id");--> statement-breakpoint
CREATE INDEX "stock_reservation_lines_stock_balance_id_idx" ON "stock_reservation_lines" ("stock_balance_id");--> statement-breakpoint
CREATE INDEX "stock_reservation_lines_deleted_at_idx" ON "stock_reservation_lines" ("deleted_at");--> statement-breakpoint
CREATE INDEX "stock_reservations_outbound_order_id_idx" ON "stock_reservations" ("outbound_order_id");--> statement-breakpoint
CREATE INDEX "stock_reservations_status_idx" ON "stock_reservations" ("status");--> statement-breakpoint
CREATE INDEX "stock_reservations_deleted_at_idx" ON "stock_reservations" ("deleted_at");--> statement-breakpoint
ALTER TABLE "refresh_token_families" ADD CONSTRAINT "refresh_token_families_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_family_id_refresh_token_families_id_fkey" FOREIGN KEY ("family_id") REFERENCES "refresh_token_families"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_roles_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_permissions_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_permissions" ADD CONSTRAINT "user_permissions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_permissions" ADD CONSTRAINT "user_permissions_permission_id_permissions_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_roles_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_warehouses" ADD CONSTRAINT "user_warehouses_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_warehouses" ADD CONSTRAINT "user_warehouses_warehouse_id_warehouses_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "warehouses"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "warehouse_locations" ADD CONSTRAINT "warehouse_locations_warehouse_id_warehouses_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "warehouses"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "warehouse_locations" ADD CONSTRAINT "warehouse_locations_parent_id_fk" FOREIGN KEY ("parent_id") REFERENCES "warehouse_locations"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "inventory_lots" ADD CONSTRAINT "inventory_lots_sku_id_skus_id_fkey" FOREIGN KEY ("sku_id") REFERENCES "skus"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "sku_barcodes" ADD CONSTRAINT "sku_barcodes_sku_id_skus_id_fkey" FOREIGN KEY ("sku_id") REFERENCES "skus"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "sku_barcodes" ADD CONSTRAINT "sku_barcodes_uom_id_uoms_id_fkey" FOREIGN KEY ("uom_id") REFERENCES "uoms"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "sku_uom_conversions" ADD CONSTRAINT "sku_uom_conversions_sku_id_skus_id_fkey" FOREIGN KEY ("sku_id") REFERENCES "skus"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "sku_uom_conversions" ADD CONSTRAINT "sku_uom_conversions_uom_id_uoms_id_fkey" FOREIGN KEY ("uom_id") REFERENCES "uoms"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "skus" ADD CONSTRAINT "skus_base_uom_id_uoms_id_fkey" FOREIGN KEY ("base_uom_id") REFERENCES "uoms"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_balances" ADD CONSTRAINT "stock_balances_warehouse_id_warehouses_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "warehouses"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_balances" ADD CONSTRAINT "stock_balances_location_id_warehouse_locations_id_fkey" FOREIGN KEY ("location_id") REFERENCES "warehouse_locations"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_balances" ADD CONSTRAINT "stock_balances_sku_id_skus_id_fkey" FOREIGN KEY ("sku_id") REFERENCES "skus"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_balances" ADD CONSTRAINT "stock_balances_lot_id_inventory_lots_id_fkey" FOREIGN KEY ("lot_id") REFERENCES "inventory_lots"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_warehouse_id_warehouses_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "warehouses"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_from_location_id_warehouse_locations_id_fkey" FOREIGN KEY ("from_location_id") REFERENCES "warehouse_locations"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_to_location_id_warehouse_locations_id_fkey" FOREIGN KEY ("to_location_id") REFERENCES "warehouse_locations"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_sku_id_skus_id_fkey" FOREIGN KEY ("sku_id") REFERENCES "skus"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_lot_id_inventory_lots_id_fkey" FOREIGN KEY ("lot_id") REFERENCES "inventory_lots"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_created_by_users_id_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "inbound_order_lines" ADD CONSTRAINT "inbound_order_lines_inbound_order_id_inbound_orders_id_fkey" FOREIGN KEY ("inbound_order_id") REFERENCES "inbound_orders"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "inbound_order_lines" ADD CONSTRAINT "inbound_order_lines_sku_id_skus_id_fkey" FOREIGN KEY ("sku_id") REFERENCES "skus"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "inbound_order_lines" ADD CONSTRAINT "inbound_order_lines_expected_uom_id_uoms_id_fkey" FOREIGN KEY ("expected_uom_id") REFERENCES "uoms"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "inbound_orders" ADD CONSTRAINT "inbound_orders_warehouse_id_warehouses_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "warehouses"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "inbound_orders" ADD CONSTRAINT "inbound_orders_created_by_users_id_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "outbound_order_lines" ADD CONSTRAINT "outbound_order_lines_outbound_order_id_outbound_orders_id_fkey" FOREIGN KEY ("outbound_order_id") REFERENCES "outbound_orders"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "outbound_order_lines" ADD CONSTRAINT "outbound_order_lines_sku_id_skus_id_fkey" FOREIGN KEY ("sku_id") REFERENCES "skus"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "outbound_order_lines" ADD CONSTRAINT "outbound_order_lines_ordered_uom_id_uoms_id_fkey" FOREIGN KEY ("ordered_uom_id") REFERENCES "uoms"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "outbound_orders" ADD CONSTRAINT "outbound_orders_warehouse_id_warehouses_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "warehouses"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "outbound_orders" ADD CONSTRAINT "outbound_orders_created_by_users_id_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "stock_reservation_lines" ADD CONSTRAINT "stock_reservation_lines_CJ93tYjF2DfH_fkey" FOREIGN KEY ("reservation_id") REFERENCES "stock_reservations"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "stock_reservation_lines" ADD CONSTRAINT "stock_reservation_lines_oJ8tBOYuUzPs_fkey" FOREIGN KEY ("outbound_order_line_id") REFERENCES "outbound_order_lines"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "stock_reservation_lines" ADD CONSTRAINT "stock_reservation_lines_stock_balance_id_stock_balances_id_fkey" FOREIGN KEY ("stock_balance_id") REFERENCES "stock_balances"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_reservation_lines" ADD CONSTRAINT "stock_reservation_lines_sku_id_skus_id_fkey" FOREIGN KEY ("sku_id") REFERENCES "skus"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_reservation_lines" ADD CONSTRAINT "stock_reservation_lines_lot_id_inventory_lots_id_fkey" FOREIGN KEY ("lot_id") REFERENCES "inventory_lots"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_reservation_lines" ADD CONSTRAINT "stock_reservation_lines_location_id_warehouse_locations_id_fkey" FOREIGN KEY ("location_id") REFERENCES "warehouse_locations"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "stock_reservations" ADD CONSTRAINT "stock_reservations_outbound_order_id_outbound_orders_id_fkey" FOREIGN KEY ("outbound_order_id") REFERENCES "outbound_orders"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "stock_reservations" ADD CONSTRAINT "stock_reservations_created_by_users_id_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL;