-- Logins, kept by Better Auth. It chose these names and column names, and writes dates as text (src/api/auth.ts).
-- After an update of better-auth, look in its release notes for table changes and add them in a new migration.
CREATE TABLE user (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  -- Always in small letters.
  email TEXT NOT NULL UNIQUE,
  emailVerified INTEGER NOT NULL DEFAULT 0,
  image TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
) STRICT;

-- One row for each place someone is logged in. ipAddress and userAgent stay empty: /privacy/ promises that we keep neither.
CREATE TABLE session (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expiresAt TEXT NOT NULL,
  ipAddress TEXT,
  userAgent TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
) STRICT;
CREATE INDEX session_user ON session (userId);

-- Holds the scrambled password. The token columns are for logging in through other companies, which we don't use.
CREATE TABLE account (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  accountId TEXT NOT NULL,
  providerId TEXT NOT NULL,
  password TEXT,
  accessToken TEXT,
  refreshToken TEXT,
  idToken TEXT,
  accessTokenExpiresAt TEXT,
  refreshTokenExpiresAt TEXT,
  scope TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
) STRICT;
CREATE INDEX account_user ON account (userId);

-- Password reset links that still work. identifier is a hash of the link, and value is the person's user id.
CREATE TABLE verification (
  id TEXT PRIMARY KEY,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  expiresAt TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
) STRICT;
CREATE INDEX verification_identifier ON verification (identifier);

-- Ours. Times are in milliseconds.

-- Added only by scripts/accounts.mjs, never through the site.
CREATE TABLE approvers (
  user_id TEXT PRIMARY KEY REFERENCES user (id) ON DELETE CASCADE
) STRICT, WITHOUT ROWID;

CREATE TABLE teachers (
  user_id TEXT PRIMARY KEY REFERENCES user (id) ON DELETE CASCADE,
  region TEXT NOT NULL,
  teaching_status TEXT NOT NULL CHECK (teaching_status IN ('public', 'private', 'retired')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  invite_code TEXT NOT NULL UNIQUE,
  accepted_terms_at INTEGER NOT NULL
) STRICT, WITHOUT ROWID;

-- Teachers who forgot their password and wait for an approver to send a link. One each, so asking again adds nothing.
CREATE TABLE reset_requests (
  user_id TEXT PRIMARY KEY REFERENCES teachers (user_id) ON DELETE CASCADE,
  asked_at INTEGER NOT NULL
) STRICT, WITHOUT ROWID;
