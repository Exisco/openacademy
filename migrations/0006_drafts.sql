-- Lessons that teachers are writing. One for each teacher and planned lesson (src/curriculum/catalogue.ts).
CREATE TABLE drafts (
  user_id TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL,
  -- Locked once it's submitted, until someone returns it.
  status TEXT NOT NULL CHECK (status IN ('draft', 'submitted')),
  minutes REAL NOT NULL,
  materials TEXT NOT NULL,
  ai_use TEXT NOT NULL CHECK (ai_use IN ('none', 'assisted', 'drafted')),
  -- JSON, as in src/lessons/format.ts.
  parts TEXT NOT NULL,
  -- A random code for the open page that saved it last. It says nothing about the person or their device.
  saved_by TEXT NOT NULL,
  -- In milliseconds.
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, plan_id)
) STRICT;
