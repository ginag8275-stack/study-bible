import { NextResponse } from 'next/server';
import {
  createSession,
  findUserByEmail,
  verifyPassword,
  sessionCookieName,
  sessionCookieOptions,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return NextResponse.json(
      { error: 'Email and password are required.' },
      { status: 400 },
    );
  }

  const row = await findUserByEmail(email);
  if (!row || !verifyPassword(password, row.password_hash)) {
    // Same message for unknown email and wrong password.
    return NextResponse.json(
      { error: 'Invalid email or password. Please try again.' },
      { status: 401 },
    );
  }

  const { token, expiresAt } = await createSession(row.id);
  const response = NextResponse.json({
    user: {
      id: row.id,
      email: row.email,
      displayName: row.display_name,
      role: row.role,
    },
  });
  response.cookies.set(sessionCookieName, token, sessionCookieOptions(expiresAt));
  return response;
}
