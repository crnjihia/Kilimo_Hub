CREATE TABLE "activities" (
	"id" varchar(36) PRIMARY KEY NOT NULL,
	"crop_id" varchar(36) NOT NULL,
	"user_id" varchar(36) NOT NULL,
	"activity_type" text NOT NULL,
	"date" timestamp NOT NULL,
	"cost" numeric(10, 2),
	"notes" text,
	"photo_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crops" (
	"id" varchar(36) PRIMARY KEY NOT NULL,
	"user_id" varchar(36) NOT NULL,
	"crop_name" text NOT NULL,
	"field" text,
	"planting_date" timestamp NOT NULL,
	"expected_harvest_date" timestamp,
	"notes" text,
	"status" text DEFAULT 'planted' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" varchar(36) PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password" text NOT NULL,
	"farm_size" text,
	"primary_crops" text[],
	"location" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "profiles_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "reminders" (
	"id" varchar(36) PRIMARY KEY NOT NULL,
	"user_id" varchar(36) NOT NULL,
	"message" text NOT NULL,
	"due_date" timestamp NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"type" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
