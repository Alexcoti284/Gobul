CREATE TABLE "rewards" (
	"user_id" uuid NOT NULL,
	"chest" integer NOT NULL,
	"item" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rewards_user_id_chest_pk" PRIMARY KEY("user_id","chest")
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "hat" text DEFAULT 'felt' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "skin" text DEFAULT 'river' NOT NULL;--> statement-breakpoint
ALTER TABLE "rewards" ADD CONSTRAINT "rewards_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "rewards_user_id_item_index" ON "rewards" USING btree ("user_id","item");