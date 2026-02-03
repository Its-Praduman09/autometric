import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const vehicles = pgTable("vehicles", {
  id: serial("id").primaryKey(),
  make: text("make").notNull(),
  model: text("model").notNull(),
  year: integer("year"),
  ownerName: text("owner_name"),
  createdAt: timestamp("created_at").defaultNow(),
});
