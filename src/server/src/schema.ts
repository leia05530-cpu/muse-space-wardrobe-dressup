import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const profile = sqliteTable("profile", {
  id: integer("id").primaryKey(),
  nickname: text("nickname").notNull().default(""),
  charName: text("char_name").notNull().default(""),
  stylePref: text("style_pref").notNull().default(""),
  onboarded: integer("onboarded").notNull().default(0),
  coins: integer("coins").notNull().default(900),
  currentOutfitId: text("current_outfit_id").notNull().default("f01"),
  lastCheckinDate: text("last_checkin_date").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const favorites = sqliteTable("favorites", {
  outfitId: text("outfit_id").primaryKey(),
  isExample: integer("is_example").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const owned = sqliteTable("owned", {
  outfitId: text("outfit_id").primaryKey(),
  source: text("source").notNull().default("buy"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const dailyRecords = sqliteTable("daily_records", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull().unique(),
  outfitId: text("outfit_id").notNull(),
  note: text("note").notNull().default(""),
  isExample: integer("is_example").notNull().default(0),
  rewarded: integer("rewarded").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
