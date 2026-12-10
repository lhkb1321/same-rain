-- Same Rain's own storage. Nothing here holds a visitor's sentence: the tool
-- runs on the visitor's device. The tables hold what the site itself records:
-- the contact form's messages, the events of the site's own key actions, and
-- what a paid lane would need.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  name TEXT,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  user_agent TEXT,
  ip_hash TEXT
);

-- One row per event (owner-accounts.md, "Events"): no content of the note.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  event TEXT NOT NULL,
  path TEXT,
  props TEXT,
  session_id TEXT,
  user_agent TEXT,
  ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS shipsite_events_created_at ON shipsite_events (created_at);

CREATE TABLE IF NOT EXISTS shipsite_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT
);

CREATE TABLE IF NOT EXISTS shipsite_allowances (
  user_id TEXT PRIMARY KEY,
  period TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS shipsite_deepen_events (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  tier TEXT NOT NULL,
  chars INTEGER NOT NULL,
  ok INTEGER NOT NULL
);
