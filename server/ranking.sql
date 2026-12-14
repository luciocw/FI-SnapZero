-- Pass an opaque 16-byte account identifier supplied by the trusted host.
-- A single insert is the arbiter of concurrent finishes for a day.
CREATE TABLE IF NOT EXISTS daily_results (
  day INTEGER NOT NULL,
  user BLOB NOT NULL CHECK (typeof(user) = 'blob' AND length(user) = 16),
  points INTEGER NOT NULL CHECK (points BETWEEN 0 AND 100),
  finished INTEGER NOT NULL,
  PRIMARY KEY (day, user)
) STRICT, WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS daily_top ON daily_results(day, points DESC, finished, user);

CREATE TABLE IF NOT EXISTS daily_attempts (
  day INTEGER NOT NULL,
  user BLOB NOT NULL CHECK (typeof(user) = 'blob' AND length(user) = 16),
  started INTEGER NOT NULL,
  PRIMARY KEY (day, user)
) STRICT, WITHOUT ROWID;
