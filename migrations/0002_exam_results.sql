-- How tries went, beside how much of the lesson came first. Totals only, like 0001: tries that went the same way share a row,
-- and a try's marks and its answers are added to separate tables, so neither table shows one child's answers together.
-- `lesson` is none, opened or finished (src/usage/results.ts). `edition` changes when the lesson's or the exam's words do.
CREATE TABLE exam_results (
  exam TEXT NOT NULL,
  edition TEXT NOT NULL,
  lesson TEXT NOT NULL,
  -- Right answers in this device's last try, or -1 for a first try.
  before INTEGER NOT NULL,
  right INTEGER NOT NULL,
  total INTEGER NOT NULL,
  tries INTEGER NOT NULL,
  PRIMARY KEY (exam, edition, lesson, before, right, total)
) STRICT, WITHOUT ROWID;

CREATE TABLE answer_results (
  exam TEXT NOT NULL,
  -- Made from the question's words, so an edited question starts from zero.
  question TEXT NOT NULL,
  lesson TEXT NOT NULL,
  -- 1 for a first try. Later tries have seen the answers explained.
  first INTEGER NOT NULL,
  -- The choice's place, from 0, or -1 for no answer.
  choice INTEGER NOT NULL,
  times INTEGER NOT NULL,
  PRIMARY KEY (exam, question, lesson, first, choice)
) STRICT, WITHOUT ROWID;
