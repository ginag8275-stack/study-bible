'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getBrowserClient } from '@/lib/supabase/client';
import type { User, Session } from '@supabase/supabase-js';

export interface AuthError {
  message: string;
  field?: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = useMemo(() => getBrowserClient(), []);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  /**
   * Sign in with email and password.
   * Returns `null` on success, or an AuthError on failure.
   */
  const signIn = useCallback(
    async (
      email: string,
      password: string,
    ): Promise<AuthError | null> => {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { message: humanizeAuthError(error) };
      }
      return null;
    },
    [supabase],
  );

  /**
   * Sign up with email, password, and display name.
   * Returns `null` on success, or an AuthError on failure.
   */
  const signUp = useCallback(
    async (
      email: string,
      password: string,
      displayName: string,
    ): Promise<AuthError | null> => {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        return { message: humanizeAuthError(error) };
      }
      return null;
    },
    [supabase],
  );

  /**
   * Sign out the current user.
   */
  const signOut = useCallback(async (): Promise<AuthError | null> => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { message: humanizeAuthError(error) };
    }
    return null;
  }, [supabase]);

  /**
   * Send a password reset email.
   * Returns `null` on success, or an AuthError on failure.
   */
  const resetPassword = useCallback(
    async (email: string): Promise<AuthError | null> => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?reset=true`,
      });

      if (error) {
        return { message: humanizeAuthError(error) };
      }
      return null;
    },
    [supabase],
  );

  return {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
    supabase,
  };
}

/**
 * Maps Supabase auth errors to human-readable messages.
 */
function humanizeAuthError(error: { message: string; status?: number }): string {
  const msg = error.message.toLowerCase();

  if (msg.includes('invalid login credentials') || msg.includes('invalid email or password')) {
    return 'Invalid email or password. Please try again.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Please check your email and confirm your account before signing in.';
  }
  if (msg.includes('user already registered') || msg.includes('already exists')) {
    return 'An account with this email already exists.';
  }
  if (msg.includes('password') && msg.includes('length')) {
    return 'Password must be at least 8 characters long.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (msg.includes('network') || msg.includes('fetch')) {
    return 'A network error occurred. Please check your connection and try again.';
  }

  // Fallback: return the original message but clean up tech jargon
  return error.message.replace(/^AuthApiError:\s*/i, '');
}
