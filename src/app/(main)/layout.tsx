import { AppShell } from '@/components/layout/AppShell';

/**
 * Main app layout — wraps all authenticated pages with the AppShell
 * (top bar, sidebar, bottom nav, etc.).
 */
export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
