CREATE TYPE "oauth_provider" AS ENUM('google', 'facebook');--> statement-breakpoint
CREATE TABLE "oauth_accounts" (
	"id" uuid PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"provider" "oauth_provider" NOT NULL,
	"provider_user_id" varchar(255) NOT NULL,
	"email" varchar(255),
	"email_verified" boolean DEFAULT false NOT NULL,
	"display_name" varchar(255),
	"avatar_url" text,
	"access_token_encrypted" text,
	"refresh_token_encrypted" text,
	"token_expires_at" timestamp with time zone,
	"scope" text,
	"raw_profile" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "oauth_states" (
	"id" uuid PRIMARY KEY,
	"provider" "oauth_provider" NOT NULL,
	"state_hash" varchar(255) NOT NULL,
	"code_verifier_hash" varchar(255),
	"redirect_uri" text NOT NULL,
	"return_to" text,
	"expires_at" timestamp with time zone NOT NULL,
	"consumed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "password_hash" DROP NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "oauth_accounts_provider_user_active_unique" ON "oauth_accounts" ("provider","provider_user_id") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "oauth_accounts_user_provider_active_unique" ON "oauth_accounts" ("user_id","provider") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "oauth_accounts_user_id_idx" ON "oauth_accounts" ("user_id");--> statement-breakpoint
CREATE INDEX "oauth_accounts_email_idx" ON "oauth_accounts" ("email");--> statement-breakpoint
CREATE INDEX "oauth_accounts_deleted_at_idx" ON "oauth_accounts" ("deleted_at");--> statement-breakpoint
CREATE UNIQUE INDEX "oauth_states_state_hash_active_unique" ON "oauth_states" ("state_hash") WHERE "deleted_at" is null;--> statement-breakpoint
CREATE INDEX "oauth_states_provider_idx" ON "oauth_states" ("provider");--> statement-breakpoint
CREATE INDEX "oauth_states_expires_at_idx" ON "oauth_states" ("expires_at");--> statement-breakpoint
CREATE INDEX "oauth_states_consumed_at_idx" ON "oauth_states" ("consumed_at");--> statement-breakpoint
CREATE INDEX "oauth_states_deleted_at_idx" ON "oauth_states" ("deleted_at");--> statement-breakpoint
ALTER TABLE "oauth_accounts" ADD CONSTRAINT "oauth_accounts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;