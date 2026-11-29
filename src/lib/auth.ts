// ============================================================================
// Auth library — self-hosted authentication on the app's own Postgres
// (DATABASE_URL). Replaces Supabase Auth entirely.
//
// - Passwords: scrypt (Node crypto, N=16384, r=8, p=1), random 16-byte salt,
//   stored as `s2$<saltHex>$<hashHex>` in study_bible.users.password_hash.
// - Sessions: 32-byte random token; only its SHA-256 hash is stored.
//   The raw token rides in an httpOnly cookie (saint_session).
//
// Every table lives in the dedicated `study_bible` schema so the shared
// Neon database that carries other applications is never touched.
// ============================================================================

import crypto from 'crypto';
import { Pool, type PoolClient } from 'pg';

const SCHEMA = 'study_bible';
const SESSION_COOKIE = 'saint_session';
const SESSION_TTL_DAYS = 30;

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set');
    }
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 3,
      idleTimeoutMillis: 30_000,
    });
  }
  return pool;
}

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
}

// ---------------------------------------------------------------------------
// Password hashing (scrypt)
// ---------------------------------------------------------------------------

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  // N=16384 (1<<14), r=8, p=1, 64-byte key
  const hash = crypto.scryptSync(password, salt, 64, {
    N: 1 << 14,
    r: 8,
    p: 1,
  });
  return `s2$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [scheme, saltHex, hashHex] = stored.split('$');
    if (scheme !== 's2' || !saltHex || !hashHex) return false;
    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(password, salt, expected.length, {
      N: 1 << 14,
      r: 8,
      p: 1,
    });
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export type CreateUserResult =
  | { ok: true; user: SessionUser }
  | { ok: false; code: 'EMAIL_TAKEN' | 'DB_ERROR'; message: string };

export async function createUser(
  email: string,
  displayName: string,
  password: string,
): Promise<CreateUserResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = hashPassword(password);
  let client: PoolClient | null = null;
  try {
    client = await getPool().connect();
    const result = await client.query(
      `INSERT INTO ${SCHEMA}.users (email, display_name, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, email, display_name, role`,
      [normalizedEmail, displayName.trim(), passwordHash],
    );
    const row = result.rows[0];
    return { ok: true, user: toUser(row) };
  } catch (err) {
    if (
      typeof err === 'object' &&
      err !== null &&
      (err as { code?: string }).code === '23505' // unique_violation
    ) {
      return {
        ok: false,
        code: 'EMAIL_TAKEN',
        message: 'An account with this email already exists.',
      };
    }
    return {
      ok: false,
      code: 'DB_ERROR',
      message: 'Could not create the account. Please try again.',
    };
  } finally {
    client?.release();
  }
}

export interface UserRow {
  id: string;
  email: string;
  display_name: string;
  role: string;
  password_hash: string;
}

/** Returns the raw user row (including password_hash) for sign-in checks. */
export async function findUserByEmail(email: string): Promise<UserRow | null> {
  let client: PoolClient | null = null;
  try {
    client = await getPool().connect();
    const result = await client.query(
      `SELECT id, email, display_name, role, password_hash
       FROM ${SCHEMA}.users WHERE email = $1`,
      [email.trim().toLowerCase()],
    );
    if (result.rowCount === 0) return null;
    return result.rows[0] as UserRow;
  } catch {
    return null;
  } finally {
    client?.release();
  }
}

function toUser(row: UserRow): SessionUser {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    role: row.role,
  };
}

// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------

export async function createSession(userId: string): Promise<{
  token: string;
  expiresAt: Date;
}> {
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = sha256Hex(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  const client = await getPool().connect();
  try {
    await client.query(
      `INSERT INTO ${SCHEMA}.sessions (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [userId, tokenHash, expiresAt],
    );
  } finally {
    client.release();
  }
  return { token, expiresAt };
}

/** Validates the token against the sessions table and returns the user. */
export async function getSessionUser(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  const tokenHash = sha256Hex(token);
  let client: PoolClient | null = null;
  try {
    client = await getPool().connect();
    const result = await client.query(
      `SELECT u.id, u.email, u.display_name, u.role
       FROM ${SCHEMA}.sessions s
       JOIN ${SCHEMA}.users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.expires_at > now()`,
      [tokenHash],
    );
    if (result.rowCount === 0) return null;
    return toUser(result.rows[0]);
  } catch {
    return null;
  } finally {
    client?.release();
  }
}

export async function deleteSession(token: string | undefined): Promise<void> {
  if (!token) return;
  let client: PoolClient | null = null;
  try {
    client = await getPool().connect();
    await client.query(`DELETE FROM ${SCHEMA}.sessions WHERE token_hash = $1`, [
      sha256Hex(token),
    ]);
  } catch {
    // Signing out must never fail the request.
  } finally {
    client?.release();
  }
}

// ---------------------------------------------------------------------------
// Cookie helpers (Next.js App Router)
// ---------------------------------------------------------------------------

export const sessionCookieName = SESSION_COOKIE;

export function sessionCookieOptions(expires: Date) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires,
  };
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}
