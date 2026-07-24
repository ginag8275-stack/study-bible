import { NextResponse } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import type { NextRequest } from 'next/server';

/**
 * Handles the Supabase email confirmation redirect.
 * Exchanges the `code` query parameter for a session, then redirects to `/`.
 *
 * Also handles password reset redirects (`?reset=true`).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const isReset = searchParams.get('reset') === 'true';

  if (code) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value;
          },
          set(name: string, value: string, options: CookieOptions) {
            request.cookies.set({ name, value, ...options });
          },
          remove(name: string, options: CookieOptions) {
            request.cookies.set({ name, value: '', ...options });
          },
        },
      },
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return NextResponse.redirect(
        `${origin}/auth/error?message=${encodeURIComponent(error.message)}`,
      );
    }
  }

  // If no code present (e.g. direct navigation), just go home
  if (isReset) {
    // Password reset flow: user clicked link in email, they're now signed in.
    // Redirect to settings or home so they can change their password.
    return NextResponse.redirect(`${origin}/settings`);
  }

  return NextResponse.redirect(`${origin}/`);
}
