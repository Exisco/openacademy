-- How often something was tried in the current hour or day, to slow down floods (src/api/limits.ts).
-- key is a scrambled mix of what was tried, by whom and when, so it names nobody. Deleted by src/api/cleanup.ts.
CREATE TABLE tries (
  key TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  ends_at INTEGER NOT NULL
) STRICT, WITHOUT ROWID;
