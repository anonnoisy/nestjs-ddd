CREATE TYPE "billing_invoice_status" AS ENUM('draft', 'open', 'partially_paid', 'paid', 'void', 'expired');--> statement-breakpoint
CREATE TYPE "payment_attempt_status" AS ENUM('pending', 'succeeded', 'failed', 'cancelled', 'expired');--> statement-breakpoint
CREATE TYPE "payment_method" AS ENUM('cash', 'bank_transfer_manual', 'virtual_account', 'qris', 'ewallet', 'card');--> statement-breakpoint
CREATE TYPE "payment_provider" AS ENUM('manual', 'midtrans', 'xendit');--> statement-breakpoint
CREATE TYPE "payment_status" AS ENUM('pending', 'requires_review', 'paid', 'failed', 'cancelled', 'expired', 'rejected', 'refunded');--> statement-breakpoint
CREATE TYPE "refund_status" AS ENUM('pending', 'succeeded', 'failed', 'cancelled');--> statement-breakpoint
CREATE TABLE "billing_invoices" (
	"id" uuid PRIMARY KEY,
	"number" varchar(80) NOT NULL,
	"customer_name" varchar(255),
	"customer_email" varchar(255),
	"status" "billing_invoice_status" DEFAULT 'draft'::"billing_invoice_status" NOT NULL,
	"currency" varchar(3) DEFAULT 'IDR' NOT NULL,
	"amount" numeric(18,4) NOT NULL,
	"amount_paid" numeric(18,4) DEFAULT '0' NOT NULL,
	"description" text,
	"due_at" timestamp with time zone,
	"paid_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "billing_payment_attempts" (
	"id" uuid PRIMARY KEY,
	"payment_id" uuid NOT NULL,
	"provider" "payment_provider" NOT NULL,
	"status" "payment_attempt_status" DEFAULT 'pending'::"payment_attempt_status" NOT NULL,
	"idempotency_key" varchar(255) NOT NULL,
	"provider_reference" varchar(255),
	"request_payload" jsonb,
	"response_payload" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "billing_payments" (
	"id" uuid PRIMARY KEY,
	"invoice_id" uuid NOT NULL,
	"provider" "payment_provider" NOT NULL,
	"method" "payment_method" NOT NULL,
	"status" "payment_status" DEFAULT 'pending'::"payment_status" NOT NULL,
	"currency" varchar(3) DEFAULT 'IDR' NOT NULL,
	"amount" numeric(18,4) NOT NULL,
	"provider_reference" varchar(255),
	"payment_url" text,
	"proof_file_key" text,
	"notes" text,
	"verified_by_user_id" uuid,
	"verified_at" timestamp with time zone,
	"paid_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"raw_payload" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "billing_refunds" (
	"id" uuid PRIMARY KEY,
	"payment_id" uuid NOT NULL,
	"provider" "payment_provider" NOT NULL,
	"status" "refund_status" DEFAULT 'pending'::"refund_status" NOT NULL,
	"amount" numeric(18,4) NOT NULL,
	"reason" text,
	"provider_reference" varchar(255),
	"raw_payload" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "billing_webhook_events" (
	"id" uuid PRIMARY KEY,
	"provider" "payment_provider" NOT NULL,
	"event_type" varchar(120) NOT NULL,
	"provider_event_id" varchar(255),
	"provider_reference" varchar(255),
	"signature_valid" boolean NOT NULL,
	"payload" jsonb NOT NULL,
	"processed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE UNIQUE INDEX "billing_invoices_number_unique" ON "billing_invoices" ("number") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "billing_invoices_status_idx" ON "billing_invoices" ("status");--> statement-breakpoint
CREATE INDEX "billing_invoices_deleted_at_idx" ON "billing_invoices" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "billing_payment_attempts_idempotency_unique" ON "billing_payment_attempts" ("provider","idempotency_key") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "billing_payment_attempts_payment_id_idx" ON "billing_payment_attempts" ("payment_id");--> statement-breakpoint
CREATE INDEX "billing_payment_attempts_provider_reference_idx" ON "billing_payment_attempts" ("provider_reference");--> statement-breakpoint
CREATE INDEX "billing_payment_attempts_deleted_at_idx" ON "billing_payment_attempts" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "billing_payments_provider_reference_unique" ON "billing_payments" ("provider","provider_reference") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "billing_payments_invoice_id_idx" ON "billing_payments" ("invoice_id");--> statement-breakpoint
CREATE INDEX "billing_payments_provider_idx" ON "billing_payments" ("provider");--> statement-breakpoint
CREATE INDEX "billing_payments_status_idx" ON "billing_payments" ("status");--> statement-breakpoint
CREATE INDEX "billing_payments_deleted_at_idx" ON "billing_payments" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "billing_refunds_provider_reference_unique" ON "billing_refunds" ("provider","provider_reference") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "billing_refunds_payment_id_idx" ON "billing_refunds" ("payment_id");--> statement-breakpoint
CREATE INDEX "billing_refunds_status_idx" ON "billing_refunds" ("status");--> statement-breakpoint
CREATE INDEX "billing_refunds_deleted_at_idx" ON "billing_refunds" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "billing_webhook_events_provider_event_unique" ON "billing_webhook_events" ("provider","provider_event_id") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "billing_webhook_events_provider_reference_idx" ON "billing_webhook_events" ("provider_reference");--> statement-breakpoint
CREATE INDEX "billing_webhook_events_processed_at_idx" ON "billing_webhook_events" ("processed_at");--> statement-breakpoint
CREATE INDEX "billing_webhook_events_deleted_at_idx" ON "billing_webhook_events" ("deleted_at");--> statement-breakpoint
ALTER TABLE "billing_payment_attempts" ADD CONSTRAINT "billing_payment_attempts_payment_id_billing_payments_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "billing_payments"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "billing_payments" ADD CONSTRAINT "billing_payments_invoice_id_billing_invoices_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "billing_invoices"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "billing_payments" ADD CONSTRAINT "billing_payments_verified_by_user_id_users_id_fkey" FOREIGN KEY ("verified_by_user_id") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "billing_refunds" ADD CONSTRAINT "billing_refunds_payment_id_billing_payments_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "billing_payments"("id") ON DELETE CASCADE;