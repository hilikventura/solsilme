CREATE TABLE "images" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"price" text DEFAULT '' NOT NULL,
	"content_type" text DEFAULT 'image/jpeg' NOT NULL,
	"blob_key" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
