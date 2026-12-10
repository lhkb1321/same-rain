-- A name column for the contact form (it asks for one) and an index on the
-- events table. Written to run on a database created by 0001 as it is and on
-- one created by this same file on a fresh environment, so the table changes
-- are idempotent: only a missing column or index is created.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  user_agent TEXT,
  ip_hash TEXT
);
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

-- The form asks for a name; a database created before this column existed
-- gets it added here (no-op when 0001 above already created it).
ALTER TABLE shipsite_contact_messages ADD COLUMN IF NOT EXISTS name TEXT;
