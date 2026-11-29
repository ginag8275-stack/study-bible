import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createUser,
  createSession,
  sessionCookieName,
  sessionCookieOptions,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

const signUpSchema = z.object({
  displayName: z.string().trim().min(1).max(60),
  email: z.string().trim().email(),
  password: z.string().min(8),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = signUpSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path?.[0];
    const message =
      field === 'password'
        ? 'Password must be at least 8 characters long.'
        : field === 'email'
          ? 'Please enter a valid email address.'
          : 'Please fill in all fields.';
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const { displayName, email, password } = parsed.data;
  const created = await createUser(email, displayName, password);
  if (!created.ok) {
    return NextResponse.json({ error: created.message }, { status: 409 });
  }

  // Auto sign-in: create the session immediately, no email confirmation step.
  const { token, expiresAt } = await createSession(created.user.id);
  const response = NextResponse.json({
    user: created.user,
    message: 'Account created. You are now signed in.',
  });
  response.cookies.set(sessionCookieName, token, sessionCookieOptions(expiresAt));
  return response;
}
