import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";

export const images = pgTable("images", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  title: text("title").notNull().default(""),
  price: text("price").notNull().default(""),
  contentType: text("content_type").notNull().default("image/jpeg"),
  blobKey: text("blob_key").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
