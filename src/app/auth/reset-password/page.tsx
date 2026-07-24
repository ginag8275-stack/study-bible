'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2, BookOpen, MailCheck, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/Card';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { user, loading: authLoading, resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Redirect if already signed in
  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/');
    }
  }, [authLoading, user, router]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setFieldError(null);

      if (!email.trim()) {
        setFieldError('Email is required.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError('Please enter a valid email address.');
        return;
      }

      setIsSubmitting(true);
      try {
        const result = await resetPassword(email.trim());
        if (result) {
          setError(result.message);
        } else {
          setIsSuccess(true);
        }
      } catch {
        setError('An unexpected error occurred. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    },
    [email, resetPassword],
  );

  if (authLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <>
      {/* Logo area */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-secondary/20">
          <BookOpen className="h-8 w-8 text-secondary" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-text-heading">
          Super Saint Study Bible
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Reset your password
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Forgot Password?</CardTitle>
          <CardDescription>
            Enter your email and we&apos;ll send you a link to reset your
            password.
          </CardDescription>
        </CardHeader>

        {isSuccess ? (
          <>
            <CardContent className="space-y-4">
              <div className="flex flex-col items-center text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
                  <MailCheck
                    className="h-7 w-7 text-success"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-sans text-base font-semibold text-text-heading">
                  Check your email
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  If an account exists for{' '}
                  <span className="font-medium text-text-verse">{email}</span>,
                  you&apos;ll receive a password reset link shortly.
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex-col space-y-2">
              <Link href="/auth/sign-in" className="w-full">
                <Button variant="outline" className="w-full" type="button">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to sign in
                </Button>
              </Link>
              <p className="text-xs text-muted-foreground">
                Didn&apos;t receive an email? Check your spam folder or{' '}
                <button
                  type="button"
                  className="text-link hover:text-link-hover underline"
                  onClick={() => {
                    setIsSuccess(false);
                    setError(null);
                  }}
                >
                  try again
                </button>
                .
              </p>
            </CardFooter>
          </>
        ) : (
          <>
            <form onSubmit={handleSubmit} noValidate>
              <CardContent className="space-y-4">
                {error && (
                  <div
                    className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                    role="alert"
                  >
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="reset-email">Email</Label>
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder="your@email.com"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldError) setFieldError(null);
                    }}
                    aria-invalid={!!fieldError}
                    aria-describedby={fieldError ? 'reset-email-error' : undefined}
                  />
                  {fieldError && (
                    <p id="reset-email-error" className="text-xs text-destructive" role="alert">
                      {fieldError}
                    </p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Sending link…
                    </>
                  ) : (
                    'Send Reset Link'
                  )}
                </Button>
              </CardContent>
            </form>

            <CardFooter>
              <p className="w-full text-center text-sm text-muted-foreground">
                <Link
                  href="/auth/sign-in"
                  className="font-medium text-link hover:text-link-hover transition-colors"
                >
                  Back to sign in
                </Link>
              </p>
            </CardFooter>
          </>
        )}
      </Card>
    </>
  );
}
