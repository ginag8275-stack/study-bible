import { NextResponse, type NextRequest } from 'next/server';
import { getSessionUser, sessionCookieName } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const user = await getSessionUser(request.cookies.get(sessionCookieName)?.value);
  return NextResponse.json({ user });
}
