-- Same Rain's own storage. Nothing here holds a visitor's sentence: the tool
-- runs on the visitor's device. The tables hold what the site must keep to
-- answer a message, count an allowance and remember a session.

CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL DEFAULT 'how',
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  user_agent TEXT,
  ip_hash TEXT
);

CREATE INDEX IF NOT EXISTS idx_contact_created ON shipsite_contact_messages (created_at);

CREATE TABLE IF NOT EXISTS shipsite_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  email TEXT,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_expires ON shipsite_sessions (expires_at);

CREATE TABLE IF NOT EXISTS shipsite_allowances (
  user_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL DEFAULT 'free',
  used INTEGER NOT NULL DEFAULT 0,
  period_start TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS shipsite_deepen_events (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  tier TEXT NOT NULL,
  chars INTEGER NOT NULL,
  ok INTEGER NOT NULL
);
