-- Who may join. Times are in milliseconds. src/api/cleanup.ts deletes old rows, as /privacy/ promises.

-- People asking to join, until an approver answers.
CREATE TABLE requests (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  -- Always in small letters, here and in invites.
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'retired-teacher', 'reviewer', 'specialist', 'other')),
  interests TEXT NOT NULL,
  asked_at INTEGER NOT NULL
) STRICT, WITHOUT ROWID;

-- Codes for approved people. Each works once, for one email.
CREATE TABLE invites (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  used_by TEXT REFERENCES user (id) ON DELETE CASCADE,
  used_at INTEGER,
  CHECK ((used_by IS NULL) = (used_at IS NULL))
) STRICT, WITHOUT ROWID;
