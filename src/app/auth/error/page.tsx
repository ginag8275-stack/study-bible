'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/Card';

export default function AuthErrorPage() {
  const searchParams = useSearchParams();
  const message = searchParams.get('message') || 'An authentication error occurred.';

  return (
    <>
      <div className="mb-8 text-center">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-text-heading">
          Super Saint Study Bible
        </h1>
      </div>

      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-7 w-7 text-destructive" aria-hidden="true" />
          </div>
          <CardTitle>Authentication Error</CardTitle>
          <CardDescription>
            Something went wrong during authentication.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <p>{message}</p>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col space-y-3">
          <Link href="/auth/sign-in" className="w-full">
            <Button variant="default" className="w-full">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Sign In
            </Button>
          </Link>
          <p className="text-xs text-muted-foreground text-center">
            If this problem persists, please contact support.
          </p>
        </CardFooter>
      </Card>
    </>
  );
}
