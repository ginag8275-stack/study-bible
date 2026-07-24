import { AppShell } from '@/components/layout/AppShell';

/**
 * Reader layout — wraps the Bible reader page with AppShell
 * (top bar, sidebar, bottom nav, etc.).
 */
export default function ReaderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
