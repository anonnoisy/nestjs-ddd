CREATE TYPE "device_platform" AS ENUM('android', 'ios', 'web');--> statement-breakpoint
CREATE TYPE "push_provider" AS ENUM('fcm');--> statement-breakpoint
CREATE TABLE "user_devices" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"provider" "push_provider" DEFAULT 'fcm'::"push_provider" NOT NULL,
	"platform" "device_platform" NOT NULL,
	"token" text NOT NULL,
	"device_id" varchar(255),
	"user_agent" text,
	"last_seen_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "permissions" ADD COLUMN "module" varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE "permissions" ADD COLUMN "action" varchar(255) NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "user_devices_token_active_unique" ON "user_devices" ("provider","token") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "user_devices_device_active_unique" ON "user_devices" ("user_id","provider","device_id") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "user_devices_user_id_idx" ON "user_devices" ("user_id");--> statement-breakpoint
CREATE INDEX "user_devices_provider_idx" ON "user_devices" ("provider");--> statement-breakpoint
CREATE INDEX "user_devices_deleted_at_idx" ON "user_devices" ("deleted_at");--> statement-breakpoint
ALTER TABLE "user_devices" ADD CONSTRAINT "user_devices_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;