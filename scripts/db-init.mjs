#!/usr/bin/env bun
/**
 * Creates the study_bible schema (users, sessions) on the Postgres at
 * DATABASE_URL. Idempotent: safe to re-run, touches ONLY objects inside the
 * `study_bible` schema — never an existing table of another application.
 *
 * Run: bun scripts/db-init.mjs
 */
import { Pool } from 'pg';

const DDL = `
CREATE SCHEMA IF NOT EXISTS study_bible;

CREATE TABLE IF NOT EXISTS study_bible.users (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email          TEXT NOT NULL,
    display_name   TEXT NOT NULL,
    password_hash  TEXT NOT NULL,
    role           TEXT NOT NULL DEFAULT 'user',
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- emails are lowercased on write; unique index enforces one account per email
CREATE UNIQUE INDEX IF NOT EXISTS study_bible_users_email_key
    ON study_bible.users (email);

CREATE TABLE IF NOT EXISTS study_bible.sessions (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES study_bible.users(id) ON DELETE CASCADE,
    token_hash  TEXT NOT NULL,
    expires_at  TIMESTAMPTZ NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS study_bible_sessions_token_hash_key
    ON study_bible.sessions (token_hash);
CREATE INDEX IF NOT EXISTS study_bible_sessions_user_idx
    ON study_bible.sessions (user_id);
CREATE INDEX IF NOT EXISTS study_bible_sessions_expiry_idx
    ON study_bible.sessions (expires_at);
`;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

try {
  await pool.query(DDL);
  const { rows } = await pool.query(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = 'study_bible' ORDER BY table_name`,
  );
  console.log(
    'study_bible schema ready. Tables:',
    rows.map((r) => r.table_name).join(', '),
  );
} catch (err) {
  console.error('db-init failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
