-- Scores that parents and teachers give Mulat on /rate-mulat/. Totals only: answers that are the same in one month share a row.
CREATE TABLE feedback_scores (
  -- In the Philippines, such as 2026-12. The day and time are never kept.
  month TEXT NOT NULL,
  -- parent or teacher (src/usage/feedback.ts).
  who TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 10),
  answers INTEGER NOT NULL,
  PRIMARY KEY (month, who, score)
) STRICT, WITHOUT ROWID;
