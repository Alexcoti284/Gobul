CREATE TYPE "public"."gear_type" AS ENUM('rod', 'reel', 'line', 'lure', 'leader');--> statement-breakpoint
CREATE TYPE "public"."length_source" AS ENUM('manual', 'photo');--> statement-breakpoint
CREATE TYPE "public"."locale" AS ENUM('es', 'en');--> statement-breakpoint
CREATE TYPE "public"."modality" AS ENUM('spinning', 'surfcasting', 'rockfishing', 'float', 'bottom', 'feeder', 'carpfishing', 'fly', 'jigging', 'trolling', 'eging', 'spearfishing', 'other');--> statement-breakpoint
CREATE TABLE "auth_sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "catches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"trip_id" uuid,
	"species_id" text NOT NULL,
	"caught_at" timestamp with time zone NOT NULL,
	"length_mm" integer,
	"length_source" "length_source",
	"weight_g" integer,
	"bait" text,
	"spot_id" uuid,
	"released" boolean,
	"photo" text,
	"is_public" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "catches_length_positive" CHECK ("catches"."length_mm" > 0),
	CONSTRAINT "catches_weight_positive" CHECK ("catches"."weight_g" > 0),
	CONSTRAINT "catches_length_has_source" CHECK (("catches"."length_mm" is null) = ("catches"."length_source" is null))
);
--> statement-breakpoint
CREATE TABLE "comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"catch_id" uuid,
	"trip_id" uuid,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "comments_one_target" CHECK (num_nonnulls("comments"."catch_id", "comments"."trip_id") = 1)
);
--> statement-breakpoint
CREATE TABLE "follows" (
	"follower_id" uuid NOT NULL,
	"followee_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "follows_follower_id_followee_id_pk" PRIMARY KEY("follower_id","followee_id"),
	CONSTRAINT "follows_not_self" CHECK ("follows"."follower_id" <> "follows"."followee_id")
);
--> statement-breakpoint
CREATE TABLE "gear" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"type" "gear_type" NOT NULL,
	"name" text NOT NULL,
	"brand" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "likes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"catch_id" uuid,
	"trip_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "likes_one_target" CHECK (num_nonnulls("likes"."catch_id", "likes"."trip_id") = 1)
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"hits" integer NOT NULL,
	"reset_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "spots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"notes" text,
	"is_public" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "spots_lat_range" CHECK ("spots"."lat" between -90 and 90),
	CONSTRAINT "spots_lng_range" CHECK ("spots"."lng" between -180 and 180)
);
--> statement-breakpoint
CREATE TABLE "trip_gear" (
	"trip_id" uuid NOT NULL,
	"gear_id" uuid NOT NULL,
	CONSTRAINT "trip_gear_trip_id_gear_id_pk" PRIMARY KEY("trip_id","gear_id")
);
--> statement-breakpoint
CREATE TABLE "trips" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"ended_at" timestamp with time zone,
	"spot_id" uuid,
	"modality" "modality",
	"notes" text,
	"is_public" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "trips_end_after_start" CHECK ("trips"."ended_at" > "trips"."started_at")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"username" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text NOT NULL,
	"bio" text,
	"area" text,
	"avatar" text,
	"locale" "locale" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catches" ADD CONSTRAINT "catches_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catches" ADD CONSTRAINT "catches_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catches" ADD CONSTRAINT "catches_spot_id_spots_id_fk" FOREIGN KEY ("spot_id") REFERENCES "public"."spots"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_catch_id_catches_id_fk" FOREIGN KEY ("catch_id") REFERENCES "public"."catches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "follows" ADD CONSTRAINT "follows_follower_id_users_id_fk" FOREIGN KEY ("follower_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "follows" ADD CONSTRAINT "follows_followee_id_users_id_fk" FOREIGN KEY ("followee_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gear" ADD CONSTRAINT "gear_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "likes" ADD CONSTRAINT "likes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "likes" ADD CONSTRAINT "likes_catch_id_catches_id_fk" FOREIGN KEY ("catch_id") REFERENCES "public"."catches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "likes" ADD CONSTRAINT "likes_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "spots" ADD CONSTRAINT "spots_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_gear" ADD CONSTRAINT "trip_gear_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_gear" ADD CONSTRAINT "trip_gear_gear_id_gear_id_fk" FOREIGN KEY ("gear_id") REFERENCES "public"."gear"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_spot_id_spots_id_fk" FOREIGN KEY ("spot_id") REFERENCES "public"."spots"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "auth_sessions_user_id_index" ON "auth_sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "catches_user_id_caught_at_index" ON "catches" USING btree ("user_id","caught_at");--> statement-breakpoint
CREATE INDEX "catches_trip_id_index" ON "catches" USING btree ("trip_id");--> statement-breakpoint
CREATE INDEX "catches_spot_id_index" ON "catches" USING btree ("spot_id");--> statement-breakpoint
CREATE INDEX "catches_photo_index" ON "catches" USING btree ("photo");--> statement-breakpoint
CREATE INDEX "catches_public_by_date" ON "catches" USING btree ("caught_at") WHERE "catches"."is_public";--> statement-breakpoint
CREATE INDEX "comments_catch_id_created_at_index" ON "comments" USING btree ("catch_id","created_at");--> statement-breakpoint
CREATE INDEX "comments_trip_id_created_at_index" ON "comments" USING btree ("trip_id","created_at");--> statement-breakpoint
CREATE INDEX "follows_followee_id_index" ON "follows" USING btree ("followee_id");--> statement-breakpoint
CREATE INDEX "gear_user_id_index" ON "gear" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "likes_catch_id_user_id_index" ON "likes" USING btree ("catch_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "likes_trip_id_user_id_index" ON "likes" USING btree ("trip_id","user_id");--> statement-breakpoint
CREATE INDEX "spots_user_id_index" ON "spots" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "trip_gear_gear_id_index" ON "trip_gear" USING btree ("gear_id");--> statement-breakpoint
CREATE INDEX "trips_user_id_started_at_index" ON "trips" USING btree ("user_id","started_at");--> statement-breakpoint
CREATE UNIQUE INDEX "trips_one_active_per_user" ON "trips" USING btree ("user_id") WHERE "trips"."ended_at" is null;