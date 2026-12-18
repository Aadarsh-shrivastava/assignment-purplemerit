PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY,
  email         TEXT UNIQUE COLLATE NOCASE,
  phone         TEXT UNIQUE,
  password_hash TEXT,
  first_name    TEXT,
  last_name     TEXT,
  username      TEXT UNIQUE COLLATE NOCASE,
  avatar_id     TEXT,
  site_color    TEXT NOT NULL DEFAULT '#592eff',
  site_font     TEXT NOT NULL DEFAULT 'Geist',
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS otp_codes (
  phone      TEXT PRIMARY KEY,
  code_hash  TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS avatars (
  id      TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mime    TEXT NOT NULL,
  data    BLOB NOT NULL
);

-- Fan details are a snapshot taken when the call was booked.
CREATE TABLE IF NOT EXISTS bookings (
  id              INTEGER PRIMARY KEY,
  creator_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status          TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'declined', 'cancelled')),
  kind            TEXT NOT NULL CHECK (kind IN ('Video', 'Voice')),
  minutes         INTEGER NOT NULL,
  price           INTEGER NOT NULL,
  starts_at       TEXT NOT NULL,
  expires_at      TEXT,
  message         TEXT NOT NULL DEFAULT '',
  fan_name        TEXT NOT NULL,
  fan_handle      TEXT,
  fan_avatar      TEXT,
  fan_since       TEXT,
  fan_prior_calls INTEGER NOT NULL DEFAULT 0,
  decline_reason  TEXT,
  decline_message TEXT,
  send_link       INTEGER
);
CREATE INDEX IF NOT EXISTS bookings_creator_status ON bookings (creator_id, status, starts_at);

-- Weekly hours, overrides, rules and time zone, stored as one validated JSON document.
CREATE TABLE IF NOT EXISTS availability (
  user_id    INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  data       TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
