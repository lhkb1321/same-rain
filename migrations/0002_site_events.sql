-- The site's own event log: a page view (once per visit), task_start,
-- task_complete and export. It holds no visitor sentence, only the event
-- name, the path and the props the page sends.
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

CREATE INDEX IF NOT EXISTS idx_events_created ON shipsite_events (created_at);
CREATE INDEX IF NOT EXISTS idx_events_name ON shipsite_events (event);
