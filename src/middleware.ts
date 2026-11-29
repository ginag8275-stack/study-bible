import { NextResponse, type NextRequest } from 'next/server';

/**
 * Session gate for our self-hosted auth. The httpOnly `saint_session` cookie
 * is the presence check; its actual validity is verified against the
 * `study_bible.sessions` table on every server-side use (/api/auth/session,
 * API routes). Middleware runs on the edge runtime, so it cannot query
 * Postgres — an invalid token simply fails server-side validation and the
 * next session fetch clears the user.
 */
export function middleware(request: NextRequest) {
  const hasSessionCookie = Boolean(request.cookies.get('saint_session')?.value);

  // Paths that do not require authentication
  const publicPaths = [
    '/auth/sign-in',
    '/auth/sign-up',
    '/auth/error',
    '/api/auth/sign-in',
    '/api/auth/sign-up',
    '/api/auth/sign-out',
    '/api/auth/session',
  ];

  const isPublicPath = publicPaths.some((p) =>
    request.nextUrl.pathname.startsWith(p),
  );

  // Allow static assets and public files through
  const isStaticAsset =
    request.nextUrl.pathname.startsWith('/_next') ||
    request.nextUrl.pathname.startsWith('/icons') ||
    request.nextUrl.pathname.startsWith('/screenshots') ||
    request.nextUrl.pathname === '/manifest.json' ||
    request.nextUrl.pathname === '/sw.js' ||
    request.nextUrl.pathname === '/favicon.ico' ||
    request.nextUrl.pathname === '/robots.txt';

  // Redirect unauthenticated users to sign-in for protected routes
  if (!hasSessionCookie && !isPublicPath && !isStaticAsset) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth/sign-in';
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users away from the auth pages
  if (hasSessionCookie && isPublicPath && !request.nextUrl.pathname.startsWith('/api/') && request.nextUrl.pathname !== '/auth/error') {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icons|screenshots|manifest.json|sw.js|sw.js.map|workbox-*).*)',
  ],
};
