-- What parents and teachers say about one lesson at its end. Totals only: the same answers about a lesson share a row.
CREATE TABLE lesson_ratings (
  lesson TEXT NOT NULL,
  -- parent, asked if the lesson helped their child, or teacher, asked if they would use it in class (src/usage/feedback.ts).
  who TEXT NOT NULL,
  answer TEXT NOT NULL CHECK (answer IN ('yes', 'no')),
  answers INTEGER NOT NULL,
  PRIMARY KEY (lesson, who, answer)
) STRICT, WITHOUT ROWID;
