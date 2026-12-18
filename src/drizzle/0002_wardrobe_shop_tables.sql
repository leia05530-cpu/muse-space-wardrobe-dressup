DROP TABLE IF EXISTS entries;
--> statement-breakpoint
DROP TABLE IF EXISTS entry_details;
--> statement-breakpoint
CREATE TABLE profile (
  id INTEGER PRIMARY KEY,
  nickname TEXT NOT NULL DEFAULT '',
  char_name TEXT NOT NULL DEFAULT '',
  style_pref TEXT NOT NULL DEFAULT '',
  onboarded INTEGER NOT NULL DEFAULT 0,
  coins INTEGER NOT NULL DEFAULT 900,
  current_outfit_id TEXT NOT NULL DEFAULT 'f01',
  last_checkin_date TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE favorites (
  outfit_id TEXT PRIMARY KEY,
  is_example INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE owned (
  outfit_id TEXT PRIMARY KEY,
  source TEXT NOT NULL DEFAULT 'buy',
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE daily_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL UNIQUE,
  outfit_id TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  is_example INTEGER NOT NULL DEFAULT 0,
  rewarded INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
