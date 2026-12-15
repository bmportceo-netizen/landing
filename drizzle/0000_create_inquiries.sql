CREATE TABLE "inquiries" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "inquiries_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" varchar(200) NOT NULL,
	"email" varchar(320) NOT NULL,
	"message" text NOT NULL,
	"phone_country" varchar(2),
	"phone_dial_code" varchar(8),
	"phone" varchar(32),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
