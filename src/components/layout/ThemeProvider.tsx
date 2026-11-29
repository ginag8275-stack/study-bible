'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ReactNode } from 'react';

/**
 * Client wrapper around next-themes.
 *
 * next-themes@0.2.1 predates the App Router's 'use client' banner, so
 * importing it directly from a Server Component (the root layout) pulls
 * createContext into the server bundle and the build fails with
 * "createContext is not a function". Wrapping it in a 'use client' boundary
 * keeps the theme context on the client where it belongs.
 */
export function ThemeProvider({
  children,
  ...props
}: {
  children: ReactNode;
  attribute?: string;
  defaultTheme?: string;
  enableSystem?: boolean;
  themes?: string[];
  value?: Record<string, string>;
}) {
  return (
    <NextThemesProvider {...props}>{children}</NextThemesProvider>
  );
}
