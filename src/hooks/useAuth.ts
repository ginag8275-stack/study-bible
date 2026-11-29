'use client';

import { useCallback, useEffect, useState } from 'react';

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
}

export interface AuthError {
  message: string;
  field?: string;
}

interface AuthSession {
  user: SessionUser | null;
}

export function useAuth() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      try {
        const res = await fetch('/api/auth/session', { cache: 'no-store' });
        if (res.ok) {
          const data: AuthSession = await res.json();
          if (!cancelled) setUser(data.user ?? null);
        }
      } catch {
        // Treat any failure as signed-out; the page will prompt sign-in.
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadSession();
    return () => {
      cancelled = true;
    };
  }, []);

  /** POST to an auth endpoint; returns the parsed error message, if any. */
  async function postAuth(
    path: string,
    payload: Record<string, string>,
  ): Promise<AuthError | null> {
    try {
      const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { message: data.error ?? 'Something went wrong. Please try again.' };
      }
      if (data.user) setUser(data.user);
      return null;
    } catch {
      return {
        message: 'A network error occurred. Please check your connection and try again.',
      };
    }
  }

  /**
   * Sign in with email and password.
   * Returns `null` on success, or an AuthError on failure.
   */
  const signIn = useCallback(async (email: string, password: string): Promise<AuthError | null> => {
    return postAuth('/api/auth/sign-in', { email, password });
  }, []);

  /**
   * Sign up with email, password, and display name.
   * Creates the account and signs the user in (no email confirmation step).
   */
  const signUp = useCallback(
    async (email: string, password: string, displayName: string): Promise<AuthError | null> => {
      return postAuth('/api/auth/sign-up', { email, password, displayName });
    },
    [],
  );

  /**
   * Sign out the current user.
   */
  const signOut = useCallback(async (): Promise<AuthError | null> => {
    const error = await postAuth('/api/auth/sign-out', {});
    if (!error) setUser(null);
    return error;
  }, []);

  return {
    user,
    loading,
    signIn,
    signUp,
    signOut,
  };
}
