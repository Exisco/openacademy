-- Totals only: no visitor, date or time (src/usage/format.ts). A row appears with the first count.
-- Never edit a migration that has run on the live site. Add a new file instead.
CREATE TABLE lesson_counts (
  id TEXT PRIMARY KEY,
  started INTEGER NOT NULL DEFAULT 0,
  finished INTEGER NOT NULL DEFAULT 0
) STRICT, WITHOUT ROWID;

CREATE TABLE exam_counts (
  id TEXT PRIMARY KEY,
  not_passed INTEGER NOT NULL DEFAULT 0,
  passed INTEGER NOT NULL DEFAULT 0,
  perfect INTEGER NOT NULL DEFAULT 0
) STRICT, WITHOUT ROWID;
